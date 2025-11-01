import React, { useEffect, useRef, useState } from 'react';
import { 
  View, 
  StyleSheet, 
  FlatList, 
  Text,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Keyboard,
  EmitterSubscription
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChatStore } from '../store/chatStore';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import ErrorMessage from './ErrorMessage';
import { Message } from '../types/types';
import { createSession, sendMessage, cancelActiveRequest } from '../services/api';

const ChatScreen: React.FC = () => {
  const flatListRef = useRef<FlatList>(null);
  const [initializing, setInitializing] = useState(true);
  const [lastError, setLastError] = useState<string | null>(null);
  
  const { 
    sessionId, 
    messages, 
    context, 
    pending, 
    lastLatencyMs,
    errors,
    setSessionId,
    addMessage,
    updateContext,
    setPending,
    setLatency,
    addError,
    clearErrors,
    resetSession
  } = useChatStore();
  
  useEffect(() => {
    const initSession = async () => {
      try {
        if (!sessionId) {
          const newSessionId = await createSession();
          setSessionId(newSessionId);
          
          addMessage({
            role: 'assistant',
            text: "Hi! I'm your support assistant. What product can I help you with today?"
          });
        }
      } catch (error) {
        console.error('Failed to initialize session:', error);
        addError('Failed to initialize chat session. Please try again.');
        setLastError('Failed to initialize chat session. Please try again.');
      } finally {
        setInitializing(false);
      }
    };
    
    initSession();
  }, [sessionId, setSessionId, addMessage, addError]);
  
  const scrollToEnd = () => {
    if (flatListRef.current) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  useEffect(() => {
    if (messages.length > 0) {
      scrollToEnd();
    }
  }, [messages]);
  
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', scrollToEnd);
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', scrollToEnd);
    
    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);
  
  const handleSendMessage = async (text: string) => {
    if (!sessionId || pending) return;
    
    addMessage({
      role: 'user',
      text
    });
    
    clearErrors();
    setLastError(null);
    
    setPending(true);
    
    try {
      const startTime = Date.now();
      const response = await sendMessage({
        sessionId,
        message: text,
        context
      });
      
      const latency = Date.now() - startTime;
      setLatency(latency);
      
      if (response.error) {
        addError(response.error);
        setLastError(response.error);
        return;
      }
      
      addMessage({
        role: 'assistant',
        text: response.reply
      });
      
      if (response.context) {
        updateContext(response.context);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to send message. Please try again.';
      
      addError(errorMessage);
      setLastError(errorMessage);
    } finally {
      setPending(false);
    }
  };
  
  const handleRetry = () => {
    clearErrors();
    setLastError(null);
    
    const lastUserMessage = [...messages]
      .reverse()
      .find(msg => msg.role === 'user');
    
    if (lastUserMessage) {
      handleSendMessage(lastUserMessage.text);
    }
  };
  
  const renderMessageItem = ({ item }: { item: Message }) => (
    <MessageBubble message={item} />
  );
  
  const renderLatencyIndicator = () => {
    if (lastLatencyMs === 0) return null;
    
    return (
      <Text style={styles.latencyText}>
        Last response: {lastLatencyMs}ms
      </Text>
    );
  };
  
  const renderError = () => {
    if (!lastError) return null;
    
    return (
      <ErrorMessage 
        message={lastError} 
        onRetry={handleRetry} 
      />
    );
  };
  
  if (initializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0084ff" />
        <Text style={styles.loadingText}>Initializing chat...</Text>
      </View>
    );
  }
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Support Bot</Text>
          {renderLatencyIndicator()}
        </View>
        
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessageItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          ListFooterComponent={
            <>
              {pending && <TypingIndicator visible={true} />}
              {renderError()}
            </>
          }
        />
        
        <MessageInput
          onSend={handleSendMessage}
          isLoading={pending}
          disabled={initializing}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e4e6eb',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  latencyText: {
    fontSize: 12,
    color: '#8e8e93',
  },
  messageList: {
    paddingVertical: 8,
    flexGrow: 1,
    paddingBottom: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8e8e93',
  },
});

export default ChatScreen;