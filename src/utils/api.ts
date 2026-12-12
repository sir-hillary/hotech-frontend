import axios from "axios";
import { apiClient } from "../api/client";
import type { ContactFormData, ContactResponse } from "../types/contact";

export const contactAPI = {
  sendMessage: async (
    formData: ContactFormData,
    idempotencyKey: string,
  ): Promise<ContactResponse> => {
    try {
      const response = await apiClient.post<ContactResponse>(
        "/api/contact/",
        {
          name: formData.name,
          email: formData.email,
          phone: formData.phone ?? "",
          service: formData.service,
          budget:
            formData.budget?.trim() === ""
              ? null
              : Number(formData.budget),
          message: formData.message,
          organization: formData.company,
          source_page: window.location.pathname,
        },
        {
          headers: {
            "Idempotency-Key": idempotencyKey,
          },
        }
      );

      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response) {
          return {
            success: false,
            error:
              error.response.data?.message ??
              "Unable to send your message. Please try again.",
          };
        }

        if (error.request) {
          return {
            success: false,
            error:
              "We could not confirm whether your message was received. If you retry, keep the form unchanged and do not reload the page.",
          };
        }
      }

      return {
        success: false,
        error: "Something went wrong while sending your message.",
      };
    }
  },
};
