import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import type { SDK } from "@course/sdk";
import { Button, Dialog, Typography } from "@course/ui";
import { useEffect, useRef, useState } from "react";
import { useStripe, useElements, CardElement } from "@stripe/react-stripe-js";

interface PaymentDialogProps {
	open: boolean;
	onClose: () => void;
	sdk: SDK;
	courseId: number;
}

function Payment({ open, onClose, sdk, courseId }: PaymentDialogProps) {
	const ref = useRef<HTMLDialogElement>(null);
	const intentRequested = useRef(false);
	const stripe = useStripe();
	const elements = useElements();

	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [clientSecret, setClientSecret] = useState<string | null>(null);

	useEffect(() => {
		if (!ref.current) return;
		if (!open) return;
		if (intentRequested.current) return;

		intentRequested.current = true;

		ref.current.showModal();

		(async () => {
			setLoading(true);
			setError(null);
			try {
				const { intent } = await sdk.payments.createPaymentIntent({ courseId });
				if (!intent.client_secret) {
					throw new Error("Missing client secret");
				}

				setClientSecret(intent.client_secret);
			} catch (err) {
				setError((err as Error).message || "Failed to initialize payment");
			} finally {
				setLoading(false);
			}
		})();
	}, [open, courseId, sdk.payments.createPaymentIntent]);

	const handleClose = () => {
		onClose();
		setError(null);
		intentRequested.current = false;
		if (!ref.current) return;
		ref.current.close();
	};

	const handlePayment = async () => {
		if (!stripe || !elements || !clientSecret) return;

		setLoading(true);
		setError(null);

		const card = elements.getElement(CardElement);
		if (!card) {
			setError("Card input not ready");
			setLoading(false);
			return;
		}

		const { error: stripeError } = await stripe.confirmCardPayment(
			clientSecret,
			{
				payment_method: { card },
			},
		);

		if (stripeError) {
			setError(stripeError.message || "Payment failed");
		} else {
			handleClose();
		}

		setLoading(false);
	};

	return (
		<Dialog.Wrapper {...{ ref }} onClose={handleClose}>
			<Dialog.Header onClose={handleClose}>Payment</Dialog.Header>

			<div className="flex flex-col gap-4 px-6 pb-6">
				<Typography.Paragraph>
					Enter your payment details below:
				</Typography.Paragraph>

				<div className="p-3 border border-[#2a2627] rounded-md">
					<CardElement
						options={{
							iconStyle: "solid",
							style: {
								base: {
									color: "#fff",
								},
							},
							hidePostalCode: true,
							classes: {
								base: "text-white placeholder-white",
								invalid: "text-red-500",
							},
						}}
					/>
				</div>

				{error && (
					<Typography.Paragraph className="text-red-500 text-sm">
						{error}
					</Typography.Paragraph>
				)}
			</div>

			<Dialog.Footer>
				<Button
					type="button"
					bg="black"
					onClick={handleClose}
					disabled={loading}
				>
					Close
				</Button>

				<Button
					type="button"
					bg="magenta"
					onClick={handlePayment}
					disabled={loading || !stripe || !elements}
				>
					{loading ? "Processing..." : "Pay"}
				</Button>
			</Dialog.Footer>
		</Dialog.Wrapper>
	);
}

export function PaymentDialog(props: PaymentDialogProps) {
	const fetched = useRef(false);
	const [stripePromise, setStripePromise] = useState<Stripe | null>(null);

	useEffect(() => {
		if (fetched.current) return;
		fetched.current = true;

		const key = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
		if (!key) return;

		const fetchStripe = async () => {
			const stripe = await loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);
			setStripePromise(stripe);
		};

		fetchStripe();
	}, []);

	if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
		<Dialog.Wrapper>
			<Dialog.Header onClose={() => null} />

			<div className="flex items-center justify-center h-64">
				<Typography.Paragraph>
					Missing VITE_STRIPE_PUBLIC_KEY environment variable.
					<br />
					Press escape to exit.
				</Typography.Paragraph>
			</div>
		</Dialog.Wrapper>;
	}

	if (!stripePromise) {
		return (
			<Dialog.Wrapper>
				<Dialog.Header onClose={() => null} />

				<div className="flex items-center justify-center h-64">
					<Typography.Paragraph>
						Loading payment gateway...
					</Typography.Paragraph>
				</div>
			</Dialog.Wrapper>
		);
	}

	const handleClose = () => {
		fetched.current = false;
		props.onClose();
	};

	return (
		<Elements stripe={stripePromise}>
			<Payment {...props} onClose={handleClose} />
		</Elements>
	);
}
