import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Message } from '../types/types';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const bubbleStyle = isUser ? styles.userBubble : styles.assistantBubble;
  const textStyle = isUser ? styles.userText : styles.assistantText;
  const containerStyle = isUser ? styles.userContainer : styles.assistantContainer;
  
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  return (
    <View style={containerStyle}>
      <View style={bubbleStyle}>
        <Text style={textStyle}>{message.text}</Text>
      </View>
      <Text style={styles.timestamp}>{formatTime(message.ts)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  userContainer: {
    alignItems: 'flex-end',
    marginVertical: 4,
    marginHorizontal: 8,
  },
  assistantContainer: {
    alignItems: 'flex-start',
    marginVertical: 4,
    marginHorizontal: 8,
  },
  userBubble: {
    backgroundColor: '#0084ff',
    borderRadius: 18,
    maxWidth: '80%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 2,
  },
  assistantBubble: {
    backgroundColor: '#e4e6eb',
    borderRadius: 18,
    maxWidth: '80%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 2,
  },
  userText: {
    color: 'white',
    fontSize: 16,
  },
  assistantText: {
    color: 'black',
    fontSize: 16,
  },
  timestamp: {
    fontSize: 12,
    color: '#8e8e93',
  },
});

export default MessageBubble;