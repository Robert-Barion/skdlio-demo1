interface ErrorLog {
  message: string;
  stack?: string;
  timestamp: string;
  url: string;
  userAgent: string;
  type: 'error' | 'warn' | 'info';
  source?: string;
}

class ErrorLogger {
  private isInitialized = false;
  private queue: ErrorLog[] = [];
  private isProcessing = false;
  private retryCount = 0;
  private maxRetries = 3;

  init() {
    if (this.isInitialized) return;
    
    // Error logger initialized
    
    // Capture console errors
    const originalError = console.error;
    const originalWarn = console.warn;
    const originalInfo = console.info;

    console.error = (...args: any[]) => {
      this.logError('error', args);
      originalError.apply(console, args);
    };

    console.warn = (...args: any[]) => {
      this.logError('warn', args);
      originalWarn.apply(console, args);
    };

    console.info = (...args: any[]) => {
      this.logError('info', args);
      originalInfo.apply(console, args);
    };

    // Capture unhandled errors
    window.addEventListener('error', (event) => {
      this.logError('error', [event.error?.message || event.message], {
        stack: event.error?.stack,
        source: 'unhandled'
      });
    });

    // Capture unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.logError('error', [event.reason?.message || 'Unhandled Promise Rejection'], {
        stack: event.reason?.stack,
        source: 'unhandledrejection'
      });
    });

    this.isInitialized = true;
    this.processQueue();
  }

  private logError(type: 'error' | 'warn' | 'info', args: any[], additionalData?: Partial<ErrorLog>) {
    const errorLog: ErrorLog = {
      message: args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
      ).join(' '),
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      type,
      ...additionalData
    };

    this.queue.push(errorLog);
    this.processQueue();
  }

  private async processQueue() {
    if (this.isProcessing || this.queue.length === 0) return;
    
    this.isProcessing = true;
    
    try {
      const batch = this.queue.splice(0, 10); // Process in batches
      
      // Sending error logs to server
      
      const response = await fetch('/api/logs/client-errors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ logs: batch }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      // Reset retry count on successful request
      this.retryCount = 0;
      
    } catch (error) {
      // If we can't send to server, at least log locally
      console.error('Failed to send error logs to server:', error);
      
      // Only retry if we haven't exceeded max retries
      if (this.retryCount < this.maxRetries) {
        this.retryCount++;
        // Put the logs back in the queue for retry
        this.queue.unshift(...this.queue.splice(0, 10));
      } else {
        // Clear the queue after max retries to prevent infinite loops
        console.warn('Max retries exceeded, clearing error log queue');
        this.queue = [];
        this.retryCount = 0;
      }
    } finally {
      this.isProcessing = false;
      
      // Process remaining items if any
      if (this.queue.length > 0) {
        setTimeout(() => this.processQueue(), 1000);
      }
    }
  }
}

export const errorLogger = new ErrorLogger(); 