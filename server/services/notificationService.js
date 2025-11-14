const twilio = require('twilio');

class NotificationService {
  constructor() {
    this.twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }

  // Send OTP via SMS
  async sendOTP(phoneNumber, otp) {
    try {
      // Format phone number for international format
      const formattedPhone = this.formatPhoneNumber(phoneNumber);

      const message = await this.twilioClient.messages.create({
        body: `Your Faceless Registration OTP is: ${otp}. Valid for 10 minutes. Do not share this code with anyone.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: formattedPhone
      });

      console.log(`OTP sent to ${formattedPhone}: ${message.sid}`);
      return {
        success: true,
        messageId: message.sid,
        sentAt: new Date()
      };

    } catch (error) {
      console.error('Twilio OTP sending failed:', error);

      // Fallback to mock OTP for development
      if (process.env.NODE_ENV === 'development') {
        console.log(`🔢 MOCK OTP for ${phoneNumber}: ${otp}`);
        return {
          success: true,
          mock: true,
          otp: otp,
          message: 'Mock OTP - check console logs'
        };
      }

      throw new Error(`Failed to send OTP: ${error.message}`);
    }
  }

  // Send verification confirmation
  async sendVerificationConfirmation(phoneNumber, userName) {
    try {
      const formattedPhone = this.formatPhoneNumber(phoneNumber);

      const message = await this.twilioClient.messages.create({
        body: `Dear ${userName}, your biometric verification has been completed successfully. Thank you for using Faceless Registration System.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: formattedPhone
      });

      return {
        success: true,
        messageId: message.sid,
        sentAt: new Date()
      };

    } catch (error) {
      console.error('Confirmation SMS failed:', error);
      throw new Error(`Failed to send confirmation: ${error.message}`);
    }
  }

  // Send security alert
  async sendSecurityAlert(phoneNumber, alertType, details = {}) {
    try {
      const formattedPhone = this.formatPhoneNumber(phoneNumber);

      const alertMessages = {
        'LOGIN_SUSPICIOUS': `Suspicious login attempt detected on your Faceless Registration account. If this wasn't you, please contact support immediately.`,
        'ACCOUNT_LOCKED': `Your Faceless Registration account has been temporarily locked due to multiple failed attempts. Please try again later or contact support.`,
        'VERIFICATION_FAILED': `Your biometric verification requires manual review. Our team will contact you within 24 hours.`,
        'PASSWORD_CHANGED': `Your Faceless Registration account password has been changed. If this wasn't you, please contact support immediately.`
      };

      const message = await this.twilioClient.messages.create({
        body: alertMessages[alertType] || 'A security alert has been triggered for your Faceless Registration account.',
        from: process.env.TWILIO_PHONE_NUMBER,
        to: formattedPhone
      });

      return {
        success: true,
        messageId: message.sid,
        alertType,
        sentAt: new Date()
      };

    } catch (error) {
      console.error('Security alert SMS failed:', error);
      throw new Error(`Failed to send security alert: ${error.message}`);
    }
  }

  // Send application status update
  async sendApplicationStatusUpdate(phoneNumber, status, serviceName) {
    try {
      const formattedPhone = this.formatPhoneNumber(phoneNumber);

      const statusMessages = {
        'pending': `Your ${serviceName} application has been received and is under review.`,
        'in_progress': `Your ${serviceName} application is being processed.`,
        'approved': `Congratulations! Your ${serviceName} application has been approved.`,
        'rejected': `Your ${serviceName} application could not be approved. Please check your email for details.`
      };

      const message = await this.twilioClient.messages.create({
        body: statusMessages[status] || `Your ${serviceName} application status has been updated.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: formattedPhone
      });

      return {
        success: true,
        messageId: message.sid,
        status,
        sentAt: new Date()
      };

    } catch (error) {
      console.error('Status update SMS failed:', error);
      throw new Error(`Failed to send status update: ${error.message}`);
    }
  }

  // Format phone number for international format
  formatPhoneNumber(phoneNumber) {
    // Remove all non-numeric characters
    let formatted = phoneNumber.replace(/\D/g, '');

    // If number doesn't start with country code, add India's code
    if (formatted.length === 10) {
      formatted = '91' + formatted; // India country code
    }

    // Ensure it starts with +
    if (!formatted.startsWith('+')) {
      formatted = '+' + formatted;
    }

    return formatted;
  }

  // Validate phone number format
  validatePhoneNumber(phoneNumber) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phoneNumber.replace(/\D/g, ''));
  }

  // Get SMS delivery status
  async getDeliveryStatus(messageId) {
    try {
      const message = await this.twilioClient.messages(messageId).fetch();
      return {
        status: message.status,
        errorCode: message.errorCode,
        errorMessage: message.errorMessage,
        dateCreated: message.dateCreated,
        dateSent: message.dateSent,
        dateUpdated: message.dateUpdated
      };
    } catch (error) {
      console.error('Failed to get delivery status:', error);
      throw new Error(`Failed to get delivery status: ${error.message}`);
    }
  }
}

module.exports = new NotificationService();