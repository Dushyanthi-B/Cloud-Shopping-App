const functions = require('firebase-functions');
const admin = require('firebase-admin');
const nodemailer = require('nodemailer');

admin.initializeApp();

// Email configuration (use environment variables in production)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: functions.config().email?.user || process.env.EMAIL_USER,
    pass: functions.config().email?.pass || process.env.EMAIL_PASS,
  },
});

// Cloud Function: Send order confirmation email
exports.sendOrderConfirmation = functions.firestore
  .document('orders/{orderId}')
  .onCreate(async (snap, context) => {
    const order = snap.data();
    const orderId = context.params.orderId;

    try {
      // Get user email from auth
      const user = await admin.auth().getUser(order.userId);
      const userEmail = user.email;

      const mailOptions = {
        from: functions.config().email?.user || process.env.EMAIL_USER,
        to: userEmail,
        subject: `Order Confirmation - Order #${orderId.slice(0, 8)}`,
        html: `
          <h2>Thank you for your order!</h2>
          <p>Your order has been received and is being processed.</p>
          <h3>Order Details:</h3>
          <p><strong>Order ID:</strong> ${orderId.slice(0, 8)}</p>
          <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
          <p><strong>Shipping Address:</strong></p>
          <p>
            ${order.shippingAddress.street}<br>
            ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zip}<br>
            ${order.shippingAddress.country}
          </p>
          <h3>Items:</h3>
          <ul>
            ${order.items.map(item => `<li>${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</li>`).join('')}
          </ul>
          <p>You can view your order history in your account.</p>
        `,
      };

      await transporter.sendMail(mailOptions);
      console.log('Order confirmation email sent to:', userEmail);
      
      // Update order status
      await snap.ref.update({ 
        status: 'processing',
        emailSent: true 
      });

      return null;
    } catch (error) {
      console.error('Error sending email:', error);
      // Don't throw - we don't want to fail the order creation
      return null;
    }
  });

// Cloud Function: Email verification reminder (optional)
exports.sendVerificationReminder = functions.auth.user().onCreate(async (user) => {
  // This function can send a reminder email if needed
  // For now, Firebase handles email verification automatically
  console.log('New user created:', user.email);
  return null;
});
