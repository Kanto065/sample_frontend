"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { HubConnection } from "@microsoft/signalr";
import { createSignalRConnection } from "@/lib/signalr-client";

interface SignalRContextType {
  connection: HubConnection | null;
  isConnected: boolean;
  send: (method: string, ...args: any[]) => Promise<void>;
  on: (method: string, callback: (...args: any[]) => void) => void;
  off: (method: string, callback?: (...args: any[]) => void) => void;
}

const SignalRContext = createContext<SignalRContextType | null>(null);

export const SignalRProvider = ({ children }: { children: React.ReactNode }) => {
  const [connection, setConnection] = useState<HubConnection | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const subscribedTopics = new Set<string>();

  useEffect(() => {
    const conn = createSignalRConnection();

    conn
      .start()
      .then(() => {
        console.log("✅ SignalR Connected");
        setIsConnected(true);
      })
      .catch((err) => {
        console.error("❌ SignalR Connection Error:", err);
        setIsConnected(false);
      });

    conn.onreconnecting(() => setIsConnected(false));
    conn.onreconnected(() => setIsConnected(true));

    setConnection(conn);

    return () => {
      conn.stop();
    };
  }, []);

  const send = async (method: string, ...args: any[]) => {
    if (!connection || connection.state !== "Connected") return;
    await connection.invoke(method, ...args);
  };

  const on = (topic: string, callback: (payload: any) => void) => {
    if (!connection) {
      console.warn("⚠️ SignalR connection not ready yet");
      return;
    }
  
    // 1️⃣ If not subscribed yet, subscribe automatically
    if (!subscribedTopics.has(topic)) {
      connection
        .invoke("Subscribe", [topic])
        .then(() => {
          subscribedTopics.add(topic);
          console.log(`🟢 Subscribed automatically to topic: ${topic}`);
        })
        .catch((err) => {
          console.error(`❌ Failed to subscribe to topic '${topic}':`, err);
        });
    }
  
    // 2️⃣ Register message handler (only for this topic)
    connection.on("message", (payload: any) => {
      try {
        // Optional: if payload contains topic field, filter
        if (payload?.topic && payload.topic.toLowerCase() !== topic.toLowerCase())
          return;
  
        console.log(`📩 [${topic}] Message received:`, payload);
        callback(payload);
      } catch (err) {
        console.error("❌ Error in message handler:", err);
      }
    });
  };

const off = (topic: string, callback?: (payload: any) => void) => {
    if (!connection) return;
  
    if (callback) {
      connection.off("message", callback);
    } else {
      connection.off("message"); // remove all "message" handlers
    }
  
    if (subscribedTopics.has(topic)) {
      connection
        .invoke("Unsubscribe", [topic])
        .then(() => {
          subscribedTopics.delete(topic);
          console.log(`🚫 Unsubscribed from topic: ${topic}`);
        })
        .catch((err) => console.warn(`⚠️ Failed to unsubscribe '${topic}':`, err));
    }
  };

  return (
    <SignalRContext.Provider value={{ connection, isConnected, send, on, off }}>
      {children}
    </SignalRContext.Provider>
  );
};

export const useSignalRContext = () => {
  const ctx = useContext(SignalRContext);
  if (!ctx)
    throw new Error("useSignalRContext must be used within SignalRProvider");
  return ctx;
};
