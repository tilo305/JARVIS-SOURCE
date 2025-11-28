/**
 * FIX CODE FOR OLLAMA STREAMING RESPONSE
 * 
 * Apply this fix to: services/ai/agentic-ollama-service.js
 * Method: handleStreamingResponse()
 * 
 * Issue: response.body.on is not a function
 * Solution: Convert Web Streams API to Node.js stream
 */

import { Readable } from 'stream';

/**
 * Handle streaming response with TTFB tracking
 * FIXED: Supports both Web Streams API and Node.js streams
 */
async handleStreamingResponse(response, startTime) {
  return new Promise(async (resolve, reject) => {
    let fullResponse = '';
    let buffer = '';
    let firstTokenTime = null;
    let tokenCount = 0;

    // Convert Web Streams API to Node.js stream
    if (!response.body) {
      reject(new Error('Response body is null'));
      return;
    }

    // Check if it's already a Node.js stream
    let stream;
    if (typeof response.body.on === 'function') {
      // Already a Node.js stream (Node.js < 18 or custom fetch)
      stream = response.body;
    } else if (typeof response.body.getReader === 'function') {
      // Web Streams API (Node.js 18+ fetch) - convert to Node.js stream
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      stream = new Readable({
        async read() {
          try {
            const { done, value } = await reader.read();
            if (done) {
              this.push(null); // End stream
            } else {
              this.push(decoder.decode(value, { stream: true }));
            }
          } catch (error) {
            this.destroy(error);
          }
        }
      });
    } else {
      reject(new Error('Unknown stream type: ' + typeof response.body));
      return;
    }

    stream.on('data', (chunk) => {
      buffer += chunk.toString();
      const lines = buffer.split('\n');

      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.trim()) continue;

        try {
          const data = JSON.parse(line);

          if (data.message?.content) {
            const content = data.message.content;

            // Track TTFB (Time To First Byte)
            if (!firstTokenTime && content) {
              firstTokenTime = Date.now();
              const ttfb = firstTokenTime - startTime;

              this.metrics.totalTTFB += ttfb;
              this.metrics.minTTFB = Math.min(this.metrics.minTTFB, ttfb);
              this.metrics.maxTTFB = Math.max(this.metrics.maxTTFB, ttfb);

              log.info(`[AgenticOllama] ⚡ TTFB: ${ttfb}ms`);

              this.emit('ttfb', {
                ttfb,
                timestamp: new Date()
              });
            }

            fullResponse += content;
            tokenCount++;

            this.emit('token', {
              content,
              tokenCount,
              timestamp: new Date()
            });

            // Emit sentence chunks for TTS
            if (this.shouldSendToTTS(fullResponse)) {
              this.emit('sentence', {
                content: fullResponse,
                timestamp: new Date()
              });
            }
          }

          // Check for done flag
          if (data.done) {
            this.emit('complete', {
              fullResponse,
              tokenCount,
              timestamp: new Date()
            });

            resolve(fullResponse);
            return;
          }
        } catch (parseError) {
          // Skip invalid JSON lines (common in streaming)
        }
      }
    });

    stream.on('end', () => {
      if (fullResponse) {
        resolve(fullResponse);
      } else {
        reject(new Error('Stream ended without response'));
      }
    });

    stream.on('error', (error) => {
      reject(error);
    });
  });
}

