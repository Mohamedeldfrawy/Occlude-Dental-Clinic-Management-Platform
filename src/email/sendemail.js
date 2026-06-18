import  nodemailer   from "nodemailer";


 export const sendEmail=async(email)=>{


     const transporter = nodemailer.createTransport({
      service:"gmail",
       
       auth: {
         user: "",
         pass: ""
       },
     });



     try {
  const info = await transporter.sendMail({
    from: '"occlude team mohamed bya" <mohmmedeldfrawy@gmail.com>', // sender address
    to: email, // list of recipients
    subject: "Reset Your Password", // subject line
    // text: "Hello world?", // plain text body
    // html: "<b>Hello world?</b>", // HTML body

    html: `
        <div style="font-family:sans-serif;padding:20px;">
          <h2>Password Reset</h2>

          <p>Click the button below to reset your password.</p>

          <a href="${resetLink}"
             style="
                background:#002366;
                color:white;
                padding:12px 20px;
                text-decoration:none;
                border-radius:8px;
                display:inline-block;
             ">
             Reset Password
          </a>

          <p style="margin-top:20px;">
            If you didn't request this, ignore this email.
          </p>
        </div>
      `
  });

  console.log("Message sent: %s", info.messageId);
  // Preview URL is only available when using an Ethereal test account
  console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
} catch (err) {
  console.error("Error while sending mail:", err);
}

}


