export const locales = {
  th: {
    title: 'คำนวณระยะทางและแบตเตอรี่ EV',
    subtitle: 'วางแผนการเดินทางของคุณด้วยความมั่นใจ',
    selectModel: 'เลือกรุ่นรถ',
    tripType: 'รูปแบบการเดินทาง',
    oneWay: 'เดินทางเที่ยวเดียว',
    commute: 'เดินทางไป-กลับ (ประจำวัน)',
    distance: 'ระยะทาง (กม.)',
    dailyDistance: 'ระยะทางต่อวัน (กม.)',
    initialBattery: 'แบตเตอรี่เริ่มต้น (%)',
    calculate: 'คำนวณ',
    calculating: 'กำลังคำนวณ...',
    
    // Result Card
    estimatedConsumption: 'ปริมาณไฟที่ใช้โดยประมาณ',
    batteryUsed: 'แบตเตอรี่ที่ใช้ไป',
    remainingBattery: 'แบตเตอรี่คงเหลือ',
    remainingRange: 'ระยะทางที่วิ่งได้อีก',
    daysPerCharge: 'จำนวนวันที่วิ่งได้ต่อการชาร์จ',
    days: 'วัน',
    chargeWarning: '⚠️ แบตเตอรี่ไม่พอ! กรุณาชาร์จเพิ่ม',
    
    // Map
    searchStart: 'ค้นหาจุดเริ่มต้น...',
    searchEnd: 'ค้นหาปลายทาง...',
    mapLoading: 'กำลังโหลดแผนที่...',
    
    // Units
    km: 'กม.',
    kWh: 'kWh',

    // Navigation
    'nav.calculator': 'คำนวณ',
    'nav.stations': 'สถานีชาร์จ',
    'nav.ev_database': 'ข้อมูลรถ EV',

    // Pro Tip
    'proTip.title': '💡 เคล็ดลับ:',
    'proTip.content': 'คลิกบนแผนที่เพื่อกำหนดจุด <strong>เริ่มต้น</strong> และ <strong>ปลายทาง</strong> ระบบจะคำนวณระยะทางให้อัตโนมัติ',
  },
  en: {
    title: 'EV Range & Trip Planner',
    subtitle: 'Plan your journey with confidence',
    selectModel: 'Select EV Model',
    tripType: 'Trip Type',
    oneWay: 'One-way Trip',
    commute: 'Routine Commute',
    distance: 'Distance (km)',
    dailyDistance: 'Daily Distance (km)',
    initialBattery: 'Initial Battery (%)',
    calculate: 'Calculate',
    calculating: 'Calculating...',
    
    // Result Card
    estimatedConsumption: 'Est. Energy Consumption',
    batteryUsed: 'Battery Used',
    remainingBattery: 'Remaining Battery',
    remainingRange: 'Remaining Range',
    daysPerCharge: 'Days per Charge',
    days: 'days',
    chargeWarning: '⚠️ Insufficient Battery! Please charge.',
    
    // Map
    searchStart: 'Search Start Point...',
    searchEnd: 'Search Destination...',
    mapLoading: 'Loading Map...',
    
    // Units
    km: 'km',
    kWh: 'kWh',

    // Navigation
    'nav.calculator': 'Calculator',
    'nav.stations': 'Stations',
    'nav.ev_database': 'EV Database',

    // Pro Tip
    'proTip.title': '💡 Pro Tip:',
    'proTip.content': 'Click on the map to set your <strong>Start</strong> and <strong>End</strong> points. The distance will be automatically calculated.',
  }
};

export type LocaleKey = keyof typeof locales.th;
