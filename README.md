# Support Bot

A mobile chat application built with React Native, TypeScript, and Expo that integrates with OpenAI's API to provide a support ticket creation experience through natural conversation.

## Features

- Real-time chat interface with message bubbles and timestamps
- Integration with OpenAI's api using the OpenAI SDK
- Support ticket creation through conversation
- Persistent chat history across app restarts

## Setup Instructions

### Prerequisites

- Node.js (v14 or later)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- OpenAI API key

### Environment Setup

1. Clone the repository
2. Create a `.env` file in the root directory with your OpenAI API key:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ```

### Installation

1. Install dependencies:
   ```
   npm install
   ```

### Running the Application

1. Start the Expo development server:
   ```
   npm start
   ```

2. Follow the instructions in the terminal to run the app on your device or emulator.

## How It Works

The app uses the OpenAI SDK to communicate directly with OpenAI's API. When you start a conversation, the app will guide you through creating a support ticket by asking for:

1. The product you need help with
2. The issue you're experiencing
3. The urgency level (low/medium/high)

After confirming these details, a ticket is created and you can continue chatting with the AI assistant.