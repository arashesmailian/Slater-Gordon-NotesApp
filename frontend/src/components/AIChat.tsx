import React, { useState, useRef, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { summarizeTasks, chatAboutTasksStream } from '@/services/aiService';
import { Bot, Send, Sparkles } from 'lucide-react';
import type { Task } from '@/types/task';

interface AIChatProps {
  tasks: Task[];
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const AIChat: React.FC<AIChatProps> = ({ tasks, isOpen, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        role: 'assistant',
        content: 'Hello! I can help you summarize your tasks or answer questions about them. Try asking "Summarize my tasks" or ask me anything about your tasks!'
      }]);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSummarize = async () => {
    if (tasks.length === 0) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'You don\'t have any tasks yet. Add some tasks first!'
      }]);
      return;
    }

    setIsLoading(true);
    setMessages(prev => [...prev, {
      role: 'user',
      content: 'Summarize my tasks'
    }]);

    try {
      const summary = await summarizeTasks(tasks);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: summary
      }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Something went wrong.';
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Sorry, I couldn't summarize your tasks. ${message}`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, {
      role: 'user',
      content: userMessage
    }]);

    setIsLoading(true);
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: ''
    }]);

    try {
      let fullReply = '';
      for await (const chunk of chatAboutTasksStream(tasks, userMessage)) {
        fullReply += chunk;
        setMessages(prev => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last.role === 'assistant') {
            next[next.length - 1] = { ...last, content: fullReply };
          }
          return next;
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Something went wrong.';
      setMessages(prev => {
        const next = [...prev];
        const last = next[next.length - 1];
        const errorContent = `Sorry, I encountered an error. ${message}`;
        if (last.role === 'assistant') {
          next[next.length - 1] = { role: 'assistant', content: errorContent };
        } else {
          next.push({ role: 'assistant', content: errorContent });
        }
        return next;
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Assistant
          </DialogTitle>
          <DialogDescription>
            Ask questions about your tasks or get a summary
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 min-h-[300px] max-h-[400px] pr-2">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <Card
                className={`max-w-[80%] ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}
              >
                <CardContent className="p-3">
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </CardContent>
              </Card>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <Card className="bg-muted">
                <CardContent className="p-3">
                  <p className="text-sm text-muted-foreground">Thinking...</p>
                </CardContent>
              </Card>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="space-y-3 pt-4 border-t">
          <Button
            onClick={handleSummarize}
            disabled={isLoading || tasks.length === 0}
            className="w-full"
            variant="outline"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Summarize Tasks
          </Button>

          <form onSubmit={handleSend} className="flex gap-2">
            <Input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me about your tasks..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={isLoading || !input.trim()}
              size="icon"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AIChat;
