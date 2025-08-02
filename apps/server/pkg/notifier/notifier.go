/*
This notifier package provides a unified interface for sending notifications
across different platforms, such as Discord, Slack, whatever... It allows for easy extension
*/
package notifier

import "fmt"

type notifierClient struct {
	name        string
	sendMessage func(string) error
}

type Notifier struct {
	notifiers []*notifierClient
}

/*
Sends a message to all registered notifiers.
If a notifier fails to send the message, it logs the error but continues sending to other notifiers.
This allows for partial failures without stopping the entire notification process.
*/
func (m *Notifier) SendMessage(message string) {
	for _, n := range m.notifiers {
		if err := n.sendMessage(message); err != nil {
			fmt.Println(fmt.Sprintf("%s notifier failed to send message: %v", n.name, err))
		}
	}
}

func NewNotifier(discordCfg DiscordCfg /*, more future notifiers configs */) *Notifier {
	discordClient := newDiscord(discordCfg)
	discordNotifier := &notifierClient{
		name:        "Discord",
		sendMessage: discordClient.sendMessage,
	}

	return &Notifier{
		notifiers: []*notifierClient{
			discordNotifier,
		},
	}
}
