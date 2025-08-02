package notifier

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
)

type discord struct {
	ChannelID string
	BotToken  string
}

type DiscordCfg struct {
	ChannelID string
	BotToken  string
}

func newDiscord(cfg DiscordCfg) *discord {
	return &discord{
		ChannelID: cfg.ChannelID,
		BotToken:  cfg.BotToken,
	}
}

func (d *discord) sendMessage(message string) error {
	payload, err := json.Marshal(map[string]string{"content": message})
	if err != nil {
		return err
	}
	url := fmt.Sprintf("https://discord.com/api/channels/%s/messages", d.ChannelID)
	body := bytes.NewBuffer(payload)
	req, err := http.NewRequest("POST", url, body)
	if err != nil {
		return err
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", fmt.Sprintf("Bot %s", d.BotToken))
	req.Header.Set("User-Agent", "DiscordBot (Courses) Go/1.0")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("failed to send message to Discord, status code: %d", resp.StatusCode)
	}

	return nil
}
