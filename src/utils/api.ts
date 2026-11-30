import axios from "axios";
import { apiClient } from "../api/client";
import type { ContactFormData, ContactResponse } from "../types/contact";

export const contactAPI = {
  sendMessage: async (formData: ContactFormData): Promise<ContactResponse> => {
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
            "Idempotency-Key": crypto.randomUUID(),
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
            error: "No response from the server. Please try again.",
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
