const fs = require('fs');
const path = require('path');

class AuditLogger {
  constructor() {
    this.logDir = path.join(__dirname, '../logs');
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  // Create audit log entry
  async createAuditLog(event, details, status, req = {}) {
    try {
      const logEntry = {
        timestamp: new Date().toISOString(),
        event,
        status,
        details,
        requestInfo: {
          ip: req.ip || req.connection.remoteAddress,
          userAgent: req.get('User-Agent'),
          method: req.method,
          url: req.url,
          headers: this.sanitizeHeaders(req.headers)
        },
        environment: process.env.NODE_ENV || 'development'
      };

      // Log to file
      await this.writeLogToFile(logEntry);

      // Log to console for development
      if (process.env.NODE_ENV === 'development') {
        console.log(`🔍 AUDIT: ${event} - ${status}`, JSON.stringify(logEntry, null, 2));
      }

      return logEntry;

    } catch (error) {
      console.error('Audit logging failed:', error);
    }
  }

  // Write log entry to file
  async writeLogToFile(logEntry) {
    try {
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const logFile = path.join(this.logDir, `audit-${today}.log`);

      const logLine = JSON.stringify(logEntry) + '\n';

      fs.appendFileSync(logFile, logLine, 'utf8');

    } catch (error) {
      console.error('Failed to write audit log to file:', error);
    }
  }

  // Sanitize headers to remove sensitive information
  sanitizeHeaders(headers) {
    const sanitized = { ...headers };

    // Remove sensitive headers
    const sensitiveHeaders = [
      'authorization',
      'cookie',
      'x-api-key',
      'x-auth-token',
      'password',
      'token'
    ];

    sensitiveHeaders.forEach(header => {
      if (sanitized[header]) {
        sanitized[header] = '[REDACTED]';
      }
    });

    // Convert header names to lowercase for consistency
    const lowercasedHeaders = {};
    Object.keys(sanitized).forEach(key => {
      lowercasedHeaders[key.toLowerCase()] = sanitized[key];
    });

    return lowercasedHeaders;
  }

  // Get audit logs for a specific user
  async getUserAuditLogs(userId, limit = 50) {
    try {
      const today = new Date().toISOString().split('T')[0];
      const logFile = path.join(this.logDir, `audit-${today}.log`);

      if (!fs.existsSync(logFile)) {
        return [];
      }

      const content = fs.readFileSync(logFile, 'utf8');
      const lines = content.trim().split('\n').filter(line => line);

      const logs = lines.map(line => {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      }).filter(log => log && log.details && log.details.userId === userId);

      return logs.slice(-limit);

    } catch (error) {
      console.error('Failed to get user audit logs:', error);
      return [];
    }
  }

  // Get audit logs for a specific event type
  async getEventAuditLogs(event, limit = 100) {
    try {
      const today = new Date().toISOString().split('T')[0];
      const logFile = path.join(this.logDir, `audit-${today}.log`);

      if (!fs.existsSync(logFile)) {
        return [];
      }

      const content = fs.readFileSync(logFile, 'utf8');
      const lines = content.trim().split('\n').filter(line => line);

      const logs = lines.map(line => {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      }).filter(log => log && log.event === event);

      return logs.slice(-limit);

    } catch (error) {
      console.error('Failed to get event audit logs:', error);
      return [];
    }
  }

  // Generate audit summary report
  async generateAuditSummary(dateRange = 7) { // Default last 7 days
    try {
      const summary = {
        totalEvents: 0,
        successfulEvents: 0,
        failedEvents: 0,
        eventTypes: {},
        userActivity: {},
        ipAddresses: {},
        timeRange: `${dateRange} days`,
        generatedAt: new Date().toISOString()
      };

      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - dateRange);

      for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
        const dateStr = date.toISOString().split('T')[0];
        const logFile = path.join(this.logDir, `audit-${dateStr}.log`);

        if (fs.existsSync(logFile)) {
          const content = fs.readFileSync(logFile, 'utf8');
          const lines = content.trim().split('\n').filter(line => line);

          lines.forEach(line => {
            try {
              const log = JSON.parse(line);
              summary.totalEvents++;

              if (log.status === 'success') {
                summary.successfulEvents++;
              } else {
                summary.failedEvents++;
              }

              // Count event types
              summary.eventTypes[log.event] = (summary.eventTypes[log.event] || 0) + 1;

              // Count user activity
              if (log.details.userId) {
                summary.userActivity[log.details.userId] = (summary.userActivity[log.details.userId] || 0) + 1;
              }

              // Count IP addresses
              if (log.requestInfo.ip) {
                summary.ipAddresses[log.requestInfo.ip] = (summary.ipAddresses[log.requestInfo.ip] || 0) + 1;
              }

            } catch (error) {
              // Skip malformed log lines
            }
          });
        }
      }

      return summary;

    } catch (error) {
      console.error('Failed to generate audit summary:', error);
      return null;
    }
  }

  // Clean old log files
  async cleanupOldLogs(daysToKeep = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

      const files = fs.readdirSync(this.logDir);

      files.forEach(file => {
        if (file.startsWith('audit-') && file.endsWith('.log')) {
          const dateStr = file.replace('audit-', '').replace('.log', '');
          const fileDate = new Date(dateStr);

          if (fileDate < cutoffDate) {
            const filePath = path.join(this.logDir, file);
            fs.unlinkSync(filePath);
            console.log(`Deleted old audit log: ${file}`);
          }
        }
      });

    } catch (error) {
      console.error('Failed to cleanup old logs:', error);
    }
  }
}

// Export singleton instance
const auditLogger = new AuditLogger();

// Export convenience function
const createAuditLog = (event, details, status, req) => {
  return auditLogger.createAuditLog(event, details, status, req);
};

module.exports = {
  auditLogger,
  createAuditLog
};