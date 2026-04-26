import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
    try {
        const transporter = nodemailer.createTransport({
            service: process.env.EMAIL_SERVICE,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        const mailOptions = {
            from: `"Event Manager" <${process.env.EMAIL_USER}>`,
            to: options.email,
            subject: options.subject,
            html: options.html,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`Email sent successfully to ${options.email} (Message ID: ${info.messageId})`);
    } catch (error) {
        console.error("Error sending email:", error.message);
        throw error; // Rethrow to let the calling function know it failed
    }
};

export default sendEmail;
