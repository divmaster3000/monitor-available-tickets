# Monitor of Available Tickets for Driving Exams (Category B, mechanic)

This Chrome Extension helps you **monitor available tickets for driving exams (category B)** on the official [Service Center of Ukraine portal](https://eqn.hsc.gov.ua/cabinet/queue).  

It automatically watches the booking map and alerts you when a ticket becomes available by **playing a sound** and showing a **confirmation dialog**.  

---

## ✨ Features
- 🖱️ **Alt+Click to select**:  
  On the queue map, press **Alt + Click** on a green/grey circle (exam location) to start monitoring that element.
- 🎯 **Target detection**:  
  The extension tracks when the circle’s `fill` color changes from **grey (#D5D5D5)** to **green (#37AE6C)**.
- 🔔 **Instant alert**:  
  When a ticket becomes available:
  - A confirmation message appears.  
  - An alarm sound plays.  
- ⏱️ **Auto-stop**:  
  Monitoring automatically stops after 30 minutes (default).  
- 🌐 **URL guard**:  
  If you leave the booking page, monitoring stops automatically.  

---

## 🛠️ How it works
1. Install the extension in your Chrome browser.  
2. Navigate to:  
   [https://eqn.hsc.gov.ua/cabinet/queue](https://eqn.hsc.gov.ua/cabinet/queue)  
3. Press **Alt + Click** on a circle (location) you want to monitor.  
   - First click → highlights and starts monitoring.  
   - Second click (same circle) → removes highlight and stops monitoring.  
4. Wait. The extension will check for changes.  
5. Once the circle turns **green (#37AE6C)**, the extension will notify you.  

---

## 📂 Project Structure
```
extension/
│── manifest.json        # Extension configuration
│── background.js        # Handles alarm sound play/stop
│── content.js           # Injected into the target page to observe circles
│── icons/               # Icons (16x16, 32x32, 48x48, 128x128)
│── README.md            # This file
```

---

## 🔊 Sound Alerts
- The alarm loops until dismissed.  
- Default volume is 90%.  
- You can stop the alarm via the confirmation popup.  

---

## 📦 Installation (Developer mode)
1. Clone this repository:
   ```bash
   git clone https://github.com/yourusername/monitor-driving-exams.git
   ```
2. Open Chrome → go to `chrome://extensions/`.  
3. Enable **Developer mode** (top right).  
4. Click **Load unpacked** and select the project folder.  
5. Navigate to the [queue page](https://eqn.hsc.gov.ua/cabinet/queue).  
6. Start monitoring!  

---

## 🚦 Limitations
- Works only on the official exam booking page (`eqn.hsc.gov.ua/cabinet/queue`).  
- You must **re-activate** monitoring if the site reloads or logs you out.  
- Only supports monitoring one circle at a time.  

---

## 📜 License
MIT License. Free to use and modify.  
