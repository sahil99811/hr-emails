const nodemailer = require('nodemailer');
const fs = require('fs');
const csv = require('csv-parse/sync');
const dotenv = require('dotenv');
const cron = require('node-cron');
const express = require('express');

dotenv.config();

const app = express();

// ==========================================
// CONFIG
// ==========================================
const CONFIG = {
  FROM_EMAIL: process.env.FROM_EMAIL,
  FROM_NAME: 'Sahil Patel',
  APP_PASSWORD: process.env.APP_PASSWORD,

  // SAFER DAILY LIMIT
  DAILY_LIMIT: 450,
  TOTAL_DAYS: 10,

  // DELAYS
  MIN_DELAY_MS: 4000,
  MAX_DELAY_MS: 8000,

  BATCH_SIZE: 20,
  BATCH_PAUSE: 30000,

  YOUR_NAME: 'Sahil Patel',
  YOUR_ROLE: 'Backend Engineer',
  YOUR_EXP: '1+ year',

  YOUR_SKILLS: [
    'Node.js',
    'Express.js',
    'MongoDB',
    'AWS',
    'Redis',
    'Kafka',
    'Microservices',
    'REST APIs',
    'Docker',
  ],

  YOUR_PHONE: '+91-9109401266',

  YOUR_LINKEDIN:
    'https://www.linkedin.com/in/sahil-patel-4b6307199',

  RESUME_PATH: './sahil_resume.pdf',

  CSV_FILE: './hr_contacts.csv',
  LOG_FILE: './sent_log.json',
  STATE_FILE: './campaign_state.json',
};

// ==========================================
// HTML TEMPLATE
// ==========================================
function getHTML(hrName, company) {
  const skills = CONFIG.YOUR_SKILLS.map(
    skill => `
      <span style="
        display:inline-block;
        background:#eff6ff;
        color:#1d4ed8;
        padding:5px 12px;
        border-radius:4px;
        margin:3px;
        font-size:12px;
        font-weight:500;
        letter-spacing:0.3px;
        border:1px solid #dbeafe;
      ">${skill}</span>
    `
  ).join('');

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  </head>

  <body style="
    margin:0;
    padding:0;
    background:#f1f5f9;
    font-family:'Helvetica Neue', Arial, sans-serif;
    color:#1e293b;
    -webkit-font-smoothing:antialiased;
  ">

    <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
      <tr>
        <td align="center">

          <!-- MAIN CARD -->
          <table width="100%" cellpadding="0" cellspacing="0" style="
            max-width:580px;
            background:#ffffff;
            border-radius:10px;
            overflow:hidden;
            border:1px solid #e2e8f0;
            box-shadow:0 2px 12px rgba(0,0,0,0.06);
          ">

            <!-- HEADER STRIP -->
            <tr>
              <td style="
                background:linear-gradient(135deg,#1e40af,#2563eb);
                padding:28px 32px;
              ">
                <p style="
                  margin:0 0 4px 0;
                  font-size:11px;
                  font-weight:600;
                  letter-spacing:1.2px;
                  text-transform:uppercase;
                  color:#bfdbfe;
                ">Job Application</p>

                <h1 style="
                  margin:0;
                  font-size:22px;
                  font-weight:700;
                  color:#ffffff;
                  letter-spacing:-0.3px;
                ">${CONFIG.YOUR_NAME}</h1>

                <p style="
                  margin:6px 0 0 0;
                  font-size:13px;
                  color:#93c5fd;
                  font-weight:400;
                ">${CONFIG.YOUR_ROLE}</p>
              </td>
            </tr>

            <!-- BODY -->
            <tr>
              <td style="padding:28px 32px 20px;">

                <!-- GREETING -->
                <p style="
                  font-size:13.5px;
                  margin:0 0 18px 0;
                  color:#334155;
                ">Dear ${hrName || 'Hiring Manager'},</p>

                <!-- INTRO -->
                <p style="
                  font-size:13px;
                  line-height:1.75;
                  color:#475569;
                  margin:0 0 14px 0;
                ">
                  I am writing to express my interest in a backend engineering role at
                  <strong style="color:#1e293b;">${company || 'your organization'}</strong>.
                  I am a <strong style="color:#1e293b;">${CONFIG.YOUR_ROLE}</strong> with
                  <strong style="color:#1e293b;">${CONFIG.YOUR_EXP}</strong> of experience
                  building scalable distributed systems and production-grade REST APIs.
                </p>

                <p style="
                  font-size:13px;
                  line-height:1.75;
                  color:#475569;
                  margin:0 0 22px 0;
                ">
                  I have hands-on experience across the full backend lifecycle — from
                  system design and API development to deployment, monitoring, and
                  performance optimization — working with teams across fintech and SaaS domains.
                </p>

                <!-- DIVIDER -->
                <hr style="border:none;border-top:1px solid #f1f5f9;margin:0 0 20px 0;" />

                <!-- SKILLS -->
                <p style="
                  margin:0 0 10px 0;
                  font-size:11px;
                  font-weight:700;
                  letter-spacing:0.9px;
                  text-transform:uppercase;
                  color:#94a3b8;
                ">Core Skills</p>

                <div style="margin:0 0 22px 0;">${skills}</div>

                <!-- DIVIDER -->
                <hr style="border:none;border-top:1px solid #f1f5f9;margin:0 0 20px 0;" />

                <!-- CLOSING -->
                <p style="
                  font-size:13px;
                  line-height:1.75;
                  color:#475569;
                  margin:0 0 14px 0;
                ">
                  My resume is attached for your review. I would welcome the opportunity
                  to discuss how my background aligns with your team's needs.
                </p>

                <p style="
                  font-size:13px;
                  line-height:1.75;
                  color:#475569;
                  margin:0 0 24px 0;
                ">Thank you for your time and consideration.</p>

                <!-- CTA BUTTON -->
                <table cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                  <tr>
                    <td>
                      <a href="${CONFIG.YOUR_LINKEDIN}" target="_blank" style="
                        background:#2563eb;
                        color:#ffffff;
                        text-decoration:none;
                        padding:10px 22px;
                        border-radius:6px;
                        font-size:12.5px;
                        font-weight:600;
                        display:inline-block;
                        letter-spacing:0.2px;
                      ">View LinkedIn Profile →</a>
                    </td>
                  </tr>
                </table>

                <!-- SIGNATURE -->
                <div style="
                  padding-top:20px;
                  border-top:1px solid #e2e8f0;
                ">
                  <p style="
                    margin:0 0 2px 0;
                    font-size:13.5px;
                    font-weight:700;
                    color:#0f172a;
                  ">${CONFIG.YOUR_NAME}</p>

                  <p style="
                    margin:0 0 8px 0;
                    font-size:12px;
                    color:#64748b;
                  ">${CONFIG.YOUR_ROLE}</p>

                  <table cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="
                        font-size:12px;
                        color:#64748b;
                        padding-right:16px;
                      ">📞 ${CONFIG.YOUR_PHONE}</td>
                      <td>
                        <a href="${CONFIG.YOUR_LINKEDIN}" style="
                          font-size:12px;
                          color:#2563eb;
                          text-decoration:none;
                        ">${CONFIG.YOUR_LINKEDIN}</a>
                      </td>
                    </tr>
                  </table>
                </div>

              </td>
            </tr>

            <!-- FOOTER -->
            <tr>
              <td style="
                background:#f8fafc;
                padding:14px 32px;
                border-top:1px solid #e2e8f0;
                text-align:center;
                font-size:11px;
                color:#94a3b8;
                letter-spacing:0.2px;
              ">
                This is a professional outreach email. Please disregard if not relevant.
              </td>
            </tr>

          </table>

        </td>
      </tr>
    </table>

  </body>
  </html>
  `;
}

// ==========================================
// TRANSPORTER
// ==========================================
function getTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: CONFIG.FROM_EMAIL,
      pass: CONFIG.APP_PASSWORD,
    },
  });
}

// ==========================================
// CSV LOADER
// ==========================================
function loadCSV() {
  if (!fs.existsSync(CONFIG.CSV_FILE)) {
    fs.writeFileSync(
      CONFIG.CSV_FILE,
      'email,name,company\n'
    );

    console.log(
      '❌ hr_emails.csv not found.'
    );

    console.log(
      '✅ File created. Add HR emails and restart.'
    );

    process.exit(0);
  }

  const rows = csv.parse(
    fs.readFileSync(CONFIG.CSV_FILE, 'utf8'),
    {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }
  ).filter(row => row.email);

  console.log(`📋 ${rows.length} valid emails loaded`);

  return rows;
}

// ==========================================
// LOGS
// ==========================================
function loadLog() {
  try {
    if (fs.existsSync(CONFIG.LOG_FILE)) {
      return JSON.parse(
        fs.readFileSync(CONFIG.LOG_FILE, 'utf8')
      );
    }
  } catch (err) {
    console.log('⚠️ Error reading log file');
  }

  return {
    sent: [],
    failed: [],
  };
}

function saveLog(log) {
  fs.writeFileSync(
    CONFIG.LOG_FILE,
    JSON.stringify(log, null, 2)
  );
}

// ==========================================
// STATE
// ==========================================
function loadState() {
  try {
    if (fs.existsSync(CONFIG.STATE_FILE)) {
      return JSON.parse(
        fs.readFileSync(CONFIG.STATE_FILE, 'utf8')
      );
    }
  } catch (err) {
    console.log('⚠️ Error reading state file');
  }

  return {
    currentDay: 1,
    completed: false,
  };
}

function saveState(state) {
  fs.writeFileSync(
    CONFIG.STATE_FILE,
    JSON.stringify(state, null, 2)
  );
}

// ==========================================
// HELPERS
// ==========================================
function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function randomDelay() {
  return Math.floor(
    Math.random() *
      (CONFIG.MAX_DELAY_MS - CONFIG.MIN_DELAY_MS + 1)
  ) + CONFIG.MIN_DELAY_MS;
}

// ==========================================
// SUBJECT GENERATOR
// ==========================================
function getRandomSubject() {
  const subjects = [
    `Backend Engineer Application — ${CONFIG.YOUR_NAME}`,
    `Application for Backend Developer Role`,
    `Node.js Backend Engineer Resume`,
    `Experienced Backend Developer`,
    `Backend Engineer Opportunity`,
  ];

  return subjects[
    Math.floor(Math.random() * subjects.length)
  ];
}

// ==========================================
// SEND DAILY BATCH
// ==========================================
async function sendDailyBatch() {
  const state = loadState();

  if (state.completed) {
    console.log('✅ Campaign already completed');
    return;
  }

  console.log(`\n🚀 Starting Day ${state.currentDay}`);

  const all = loadCSV();

  const log = loadLog();

  const remaining = all.filter(
    row => !log.sent.includes(row.email)
  );

  if (!remaining.length) {
    console.log('🎉 All emails already sent');

    state.completed = true;

    saveState(state);

    return;
  }

  const todayBatch = remaining.slice(
    0,
    CONFIG.DAILY_LIMIT
  );

  console.log(
    `📤 Sending ${todayBatch.length} emails today`
  );

  const transporter = getTransporter();

  try {
    await transporter.verify();

    console.log('✅ SMTP Ready');
  } catch (err) {
    console.log('❌ SMTP Error');
    console.log(err.message);
    return;
  }

  let sent = 0;
  let failed = 0;

  for (let i = 0; i < todayBatch.length; i++) {
    const { email, name, company } = todayBatch[i];

    try {
      console.log(
        `\n📨 Sending to ${email}`
      );

      await transporter.sendMail({
        from: `${CONFIG.FROM_NAME} <${CONFIG.FROM_EMAIL}>`,
        to: email,

        subject: getRandomSubject(),

        html: getHTML(name, company),

        attachments: fs.existsSync(CONFIG.RESUME_PATH)
          ? [
              {
                filename: 'Sahil_Patel_Resume.pdf',
                path: CONFIG.RESUME_PATH,
              },
            ]
          : [],
      });

      log.sent.push(email);

      sent++;

      console.log(
        `✅ ${sent}/${todayBatch.length} Sent`
      );
    } catch (err) {
      failed++;

      const alreadyFailed = log.failed.find(
        item => item.email === email
      );

      if (!alreadyFailed) {
        log.failed.push({
          email,
          error: err.message,
        });
      }

      console.log(
        `❌ Failed → ${email}`
      );

      console.log(err.message);
    }

    saveLog(log);

    // RANDOM DELAY
    const delay = randomDelay();

    console.log(
      `⏳ Waiting ${Math.floor(delay / 1000)}s`
    );

    await wait(delay);

    // BATCH COOL DOWN
    if (
      (i + 1) % CONFIG.BATCH_SIZE === 0 &&
      i + 1 < todayBatch.length
    ) {
      console.log(
        `\n⏸ Cooling for ${
          CONFIG.BATCH_PAUSE / 1000
        } seconds...\n`
      );

      await wait(CONFIG.BATCH_PAUSE);
    }
  }

  console.log('\n📊 DAILY SUMMARY');
  console.log('======================');
  console.log(`✅ Sent   : ${sent}`);
  console.log(`❌ Failed : ${failed}`);

  state.currentDay += 1;

  if (state.currentDay > CONFIG.TOTAL_DAYS) {
    state.completed = true;

    console.log('\n🎉 Campaign completed');
  }

  saveState(state);
}

// ==========================================
// ROUTES
// ==========================================

// HEALTH CHECK
app.get('/', (req, res) => {
  res.send('✅ Email Campaign Server Running');
});

// MANUAL TRIGGER
app.get('/send', async (req, res) => {
  try {
    await sendDailyBatch();

    res.send('✅ Emails processed');
  } catch (err) {
    console.log(err);

    res.status(500).send('❌ Error sending emails');
  }
});

// RESET STATE
app.get('/reset', (req, res) => {
  fs.writeFileSync(
    CONFIG.LOG_FILE,
    JSON.stringify(
      {
        sent: [],
        failed: [],
      },
      null,
      2
    )
  );

  fs.writeFileSync(
    CONFIG.STATE_FILE,
    JSON.stringify(
      {
        currentDay: 1,
        completed: false,
      },
      null,
      2
    )
  );

  res.send('✅ Campaign reset complete');
});

// ==========================================
// CRON JOB
// ==========================================
cron.schedule(
  '0 8 * * *',
  async () => {
    console.log('\n⏰ 8 AM Triggered');

    try {
      await sendDailyBatch();
    } catch (err) {
      console.log('❌ Cron Error');
      console.log(err);
    }
  },
  {
    timezone: 'Asia/Kolkata',
  }
);

// ==========================================
// START SERVER
// ==========================================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  sendDailyBatch();
  console.log(`✅ Server started on port ${PORT}`);
  console.log('📅 Cron scheduled for 8 AM IST daily');
});