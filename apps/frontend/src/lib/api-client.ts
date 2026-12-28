import axios from "axios";
import { setupInterceptors } from "./http-interceptor";

const letterTerminalClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true,
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
});

const clientList = [letterTerminalClient];

for (const client of clientList) {
    setupInterceptors(client);
}

export { letterTerminalClient };
