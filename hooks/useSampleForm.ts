import {
  ChangeEvent,
  FormEventHandler,
  useCallback,
  useEffect,
  useState,
} from "react";
import { useSignalRContext } from "@/provider/SingnalRProvider";

type FormValues = {
  firstName: string;
  lastName: string;
  phone: number;
  email: string;
  requiresPickup: boolean;
  authorizedBy: string;
  availableFrom: string;
  closingTime: string;
  pickupInstructions: string;
};

type UseSampleFormOptions<TResponse, THubMessage = TResponse> = {
  endpoint?: string;
  onSuccess?: (data: TResponse) => void;
  onError?: (error: Error) => void;
  subscriptionTopic?: string;
  onHubMessage?: (message: THubMessage) => void;
};

const createDefaultValues = (): FormValues => ({
  firstName: "",
  lastName: "",
  phone: 0,
  email: "",
  requiresPickup: false,
  authorizedBy: "",
  availableFrom: "",
  closingTime: "",
  pickupInstructions: "",
});

export function useSampleForm<TResponse = unknown, THubMessage = TResponse>({
  endpoint = "https://pep.ebsbd.com:5165/api/PEPJob/CreateJob",
  onSuccess,
  onError,
  subscriptionTopic,
  onHubMessage,
}: UseSampleFormOptions<TResponse, THubMessage> = {}) {
  const { on: subscribe, off: unsubscribe } = useSignalRContext();
  const [values, setValues] = useState<FormValues>(() => createDefaultValues());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResponse, setLastResponse] = useState<TResponse | null>(null);
  const [latestHubMessage, setLatestHubMessage] = useState<
    THubMessage | null
  >(null);

  const updateField = useCallback(
    <Field extends keyof FormValues>(field: Field, value: FormValues[Field]) => {
      setValues((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleChange = useCallback(
    (
      event: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => {
      const { name, type } = event.target;
      const value =
        type === "checkbox"
          ? (event.target as HTMLInputElement).checked
          : event.target.value;

      updateField(name as keyof FormValues, value as FormValues[keyof FormValues]);
    },
    [updateField]
  );

  const handleSubmit = useCallback<FormEventHandler<HTMLFormElement>>(
    async (event) => {
      event.preventDefault();

      setIsSubmitting(true);
      setError(null);

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data: TResponse = await response.json();
        setLastResponse(data);
        onSuccess?.(data);
      } catch (submissionError) {
        const errorObject =
          submissionError instanceof Error
            ? submissionError
            : new Error("Unable to submit form.");
        setError(errorObject.message);
        onError?.(errorObject);
      } finally {
        setIsSubmitting(false);
      }
    },
    [endpoint, onError, onSuccess, values]
  );

  const reset = useCallback(() => {
    setValues(createDefaultValues());
    setError(null);
    setLastResponse(null);
    setLatestHubMessage(null);
  }, []);

  const handleHubMessage = useCallback(
    (payload: unknown) => {
      const typedPayload = payload as THubMessage;
      setLatestHubMessage(typedPayload);
      onHubMessage?.(typedPayload);
    },
    [onHubMessage]
  );

  useEffect(() => {
    if (!subscriptionTopic) {
      return;
    }

    subscribe(subscriptionTopic, handleHubMessage);

    return () => {
      unsubscribe(subscriptionTopic, handleHubMessage);
    };
  }, [handleHubMessage, subscribe, subscriptionTopic, unsubscribe]);

  useEffect(() => {
    setLatestHubMessage(null);
  }, [subscriptionTopic]);

  return {
    values,
    error,
    isSubmitting,
    lastResponse,
    latestHubMessage,
    handleChange,
    handleSubmit,
    reset,
    updateField,
  };
}
