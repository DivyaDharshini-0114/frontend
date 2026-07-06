import React, { useState, useEffect } from 'react';
import {
  Elements,
  CardElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { Button, Form, Alert, Spinner } from 'react-bootstrap';
import { loadStripe } from '@stripe/stripe-js';
import paymentService, { PaymentIntent } from '../../services/paymentService';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || '');

interface PaymentFormProps {
  amount: number;
  currency?: string;
  orderId?: string;
  onSuccess: (paymentIntent: any) => void;
  onError: (error: string) => void;
  customerInfo?: {
    name: string;
    email: string;
    phone?: string;
  };
  billingAddress?: {
    line1: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
}

const CardPaymentForm: React.FC<PaymentFormProps> = ({
  amount,
  currency = 'usd',
  orderId,
  onSuccess,
  onError,
  customerInfo,
  billingAddress
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentIntent, setPaymentIntent] = useState<PaymentIntent | null>(null);
  const [saveCard, setSaveCard] = useState(false);

  useEffect(() => {
    // Create payment intent when component mounts
    createPaymentIntent();
  }, [amount, currency, orderId]);

  const createPaymentIntent = async () => {
    try {
      const intent = await paymentService.createPaymentIntent({
        amount,
        currency,
        orderId,
        metadata: {
          customerName: customerInfo?.name || '',
          customerEmail: customerInfo?.email || ''
        }
      });
      setPaymentIntent(intent);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize payment');
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements || !paymentIntent) {
      return;
    }

    setLoading(true);
    setError(null);

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      setError('Card information is required');
      setLoading(false);
      return;
    }

    try {
      // Confirm payment with Stripe
      const { paymentIntent: confirmedPayment, error: stripeError } = await paymentService.confirmPayment(
        stripe,
        elements,
        paymentIntent.clientSecret,
        {
          paymentMethod: {
            card: cardElement,
            billing_details: {
              name: customerInfo?.name,
              email: customerInfo?.email,
              phone: customerInfo?.phone,
              address: billingAddress
            }
          }
        }
      );

      if (stripeError) {
        setError(stripeError.message || 'Payment failed');
      } else if (confirmedPayment) {
        // Save payment method if requested
        if (saveCard && confirmedPayment.payment_method) {
          try {
            await paymentService.savePaymentMethod(confirmedPayment.payment_method.id);
          } catch (saveError) {
            console.warn('Failed to save payment method:', saveError);
          }
        }

        onSuccess(confirmedPayment);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment processing failed');
    } finally {
      setLoading(false);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
      },
      invalid: {
        color: '#9e2146',
      },
    },
    hidePostalCode: !!billingAddress?.postal_code
  };

  if (!paymentIntent) {
    return (
      <div className="text-center py-4">
        <Spinner animation="border" size="sm" />
        <div className="mt-2">Initializing payment...</div>
      </div>
    );
  }

  return (
    <Form onSubmit={handleSubmit}>
      {error && (
        <Alert variant="danger" className="mb-3">
          {error}
        </Alert>
      )}

      <div className="mb-4">
        <h5 className="mb-3">Payment Information</h5>
        <div className="border rounded p-3 bg-light">
          <CardElement options={cardElementOptions} />
        </div>
      </div>

      <Form.Check
        type="checkbox"
        id="save-card"
        label="Save this card for future payments"
        checked={saveCard}
        onChange={(e) => setSaveCard(e.target.checked)}
        className="mb-4"
      />

      <div className="mb-3">
        <small className="text-muted">
          Your payment information is secure and encrypted. We never store your full card details.
        </small>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-100"
        disabled={!stripe || loading}
      >
        {loading ? (
          <>
            <Spinner animation="border" size="sm" className="me-2" />
            Processing...
          </>
        ) : (
          `Pay ${paymentService.formatCurrency(amount, currency)}`
        )}
      </Button>

      <div className="mt-3 text-center">
        <small className="text-muted">
          Powered by Stripe • Your payment is protected by industry-standard encryption
        </small>
      </div>
    </Form>
  );
};

const StripePaymentForm: React.FC<PaymentFormProps> = (props) => {
  return (
    <Elements stripe={stripePromise}>
      <CardPaymentForm {...props} />
    </Elements>
  );
};

export default StripePaymentForm;