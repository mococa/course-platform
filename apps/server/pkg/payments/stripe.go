package payments

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/stripe/stripe-go/v82"
	"github.com/stripe/stripe-go/v82/webhook"
)

type StripePayment struct {
	Client        *stripe.Client
	context       context.Context
	webhookSecret string
}

type StripeWebhookPayload struct {
	*stripe.PaymentIntent
	Type stripe.EventType
}

func NewStripe(ctx context.Context, apiKey, webhookSecret string) (*StripePayment, error) {
	client := stripe.NewClient(apiKey)
	if client == nil {
		return nil, errors.New("failed to create Stripe client")
	}

	return &StripePayment{
		context:       ctx,
		Client:        client,
		webhookSecret: webhookSecret,
	}, nil
}

/*
Creates a new payment intent with the specified amount and metadata, returning it afterwards.
The amount should be in the smallest currency unit (e.g., cents for USD).

This should be called when a user wants to make a payment for a course or service.
*/
func (s *StripePayment) CreatePaymentIntent(amount int64, metadata map[string]string) (*stripe.PaymentIntent, error) {
	params := &stripe.PaymentIntentCreateParams{
		Amount:   stripe.Int64(amount),
		Currency: stripe.String(string(stripe.CurrencyUSD)),
		AutomaticPaymentMethods: &stripe.PaymentIntentCreateAutomaticPaymentMethodsParams{
			Enabled:        stripe.Bool(true),
			AllowRedirects: stripe.String("always"),
		},
		Metadata: metadata,
	}

	intent, err := s.Client.V1PaymentIntents.Create(s.context, params)
	if err != nil {
		return nil, err
	}

	return intent, nil
}

/*
Cancels a payment intent by its ID, which can be used if the user decides to cancel the payment process.
*/
func (s *StripePayment) CancelPaymentIntent(intentID string) error {
	_, err := s.Client.V1PaymentIntents.Cancel(s.context, intentID, nil)
	if err != nil {
		return err
	}

	return nil
}

/*
Retrieves a payment intent by its ID, returning the intent details.
This can be used to check the status of a payment intent after it has been created.
*/
func (s *StripePayment) RetrievePaymentIntent(intentID string) (*stripe.PaymentIntent, error) {
	intent, err := s.Client.V1PaymentIntents.Retrieve(s.context, intentID, nil)
	if err != nil {
		return nil, err
	}

	return &stripe.PaymentIntent{
		ID:     intent.ID,
		Status: intent.Status,
	}, nil
}

/*
Handles incoming Stripe webhook events, verifying the signature and parsing the event data.
This is used to process events like payment intent creation, success, or failure.
It returns a StripeWebhookPayload containing the event type and payment intent details.
*/
func (s *StripePayment) WebhookHandler(body []byte, signature string) (*StripeWebhookPayload, error) {
	event, err := webhook.ConstructEventWithOptions(body, signature, s.webhookSecret, webhook.ConstructEventOptions{
		IgnoreAPIVersionMismatch: true,
	})
	if err != nil {
		fmt.Println("Failed to verify webhook signature:", err)
		return nil, errors.New("failed to verify webhook signature.")
	}

	switch event.Type {
	case
		stripe.EventTypePaymentIntentCreated,
		stripe.EventTypePaymentIntentSucceeded,
		stripe.EventTypePaymentIntentPaymentFailed:

		intent := getPaymentIntent(event)
		if intent == nil {
			return nil, errors.New("failed to parse payment intent from event")
		}

		return &StripeWebhookPayload{
			Type:          event.Type,
			PaymentIntent: intent,
		}, nil

	// Ignore unhandled events
	default:
		return nil, nil
	}
}

func getPaymentIntent(event stripe.Event) *stripe.PaymentIntent {
	var intent stripe.PaymentIntent
	if err := json.Unmarshal(event.Data.Raw, &intent); err != nil {
		return nil
	}

	return &intent
}
