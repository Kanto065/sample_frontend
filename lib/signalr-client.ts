import * as signalR from "@microsoft/signalr";

let connection: signalR.HubConnection | null = null;

export const createSignalRConnection = () => {
  if (!connection) {
    connection = new signalR.HubConnectionBuilder()
      .withUrl(
        process.env.NEXT_PUBLIC_SIGNALR_URL ||
          "https://pep.ebsbd.com:5165/PEPNotification",
        {
          withCredentials: true,
        }
      )
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build();
  }
  return connection;
};