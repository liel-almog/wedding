package messaging

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"time"
)

// ValidateTemplates checks the exact template shape used by send before dispatch is enabled.
func (w Worker) TemplateBodies(ctx context.Context, accountID string) (map[string]string, error) {
	bodies := map[string]string{}
	if !regexp.MustCompile(`^[0-9]+$`).MatchString(accountID) {
		return nil, errors.New("invalid WhatsApp business account ID")
	}
	client := w.Client
	if client == nil {
		client = &http.Client{Timeout: 15 * time.Second}
	}
	for _, item := range []struct{ name, language string }{{w.TemplateEN, "en"}, {w.TemplateHE, "he"}} {
		u := url.URL{Scheme: "https", Host: "graph.facebook.com", Path: "/" + w.GraphVersion + "/" + accountID + "/message_templates"}
		q := u.Query()
		q.Set("name", item.name)
		q.Set("fields", "name,language,status,components")
		q.Set("limit", "100")
		u.RawQuery = q.Encode()
		req, err := http.NewRequestWithContext(ctx, http.MethodGet, u.String(), nil)
		if err != nil {
			return nil, err
		}
		req.Header.Set("Authorization", "Bearer "+w.AccessToken)
		resp, err := client.Do(req)
		if err != nil {
			return nil, errors.New("cannot validate WhatsApp templates")
		}
		var result struct {
			Data []struct {
				Name       string `json:"name"`
				Language   string `json:"language"`
				Status     string `json:"status"`
				Components []struct {
					Type string `json:"type"`
					Text string `json:"text"`
				} `json:"components"`
			} `json:"data"`
			Paging struct {
				Next string `json:"next"`
			} `json:"paging"`
		}
		err = json.NewDecoder(http.MaxBytesReader(nil, resp.Body, 1<<20)).Decode(&result)
		resp.Body.Close()
		if err != nil || resp.StatusCode != http.StatusOK || result.Paging.Next != "" {
			return nil, errors.New("cannot validate WhatsApp templates")
		}
		valid := false
		bodyText := ""
		for _, t := range result.Data {
			if t.Name != item.name || t.Language != item.language || t.Status != "APPROVED" {
				continue
			}
			body := 0
			candidateBody := ""
			footer := ""
			compatible := true
			for _, c := range t.Components {
				switch strings.ToUpper(c.Type) {
				case "BODY":
					body++
					candidateBody = c.Text
					matches := regexp.MustCompile(`\{\{([^{}]+)\}\}`).FindAllStringSubmatch(c.Text, -1)
					if len(matches) != 3 || matches[0][1] != "1" || matches[1][1] != "2" || matches[2][1] != "3" {
						compatible = false
					}
				case "FOOTER":
					if footer != "" {
						compatible = false
					}
					footer = c.Text
					if strings.Contains(c.Text, "{{") {
						compatible = false
					}
				default:
					compatible = false
				}
			}
			if compatible && body == 1 {
				valid = true
				bodyText = candidateBody
				if footer != "" {
					bodyText += "\n" + footer
				}
			}
		}
		if !valid {
			return nil, fmt.Errorf("WhatsApp template %q for %s is unavailable or incompatible", item.name, item.language)
		}
		bodies[item.language] = bodyText
	}
	return bodies, nil
}

func (w Worker) ValidateTemplates(ctx context.Context, accountID string) error {
	_, err := w.TemplateBodies(ctx, accountID)
	return err
}
