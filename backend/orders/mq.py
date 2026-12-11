
import os
import json
from azure.servicebus import ServiceBusClient, ServiceBusMessage

CONNECTION_STRING = os.getenv("SERVICE_BUS_CONNECTION_STRING")
QUEUE_NAME = "orders"


def publish(order):
    try:
        with ServiceBusClient.from_connection_string(
            CONNECTION_STRING
        ) as client:

            with client.get_queue_sender(
                queue_name=QUEUE_NAME
            ) as sender:

                message = ServiceBusMessage(json.dumps(order))
                sender.send_messages(message)

    except Exception as error:
        print(f"Service Bus error: {error}")
