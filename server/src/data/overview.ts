export const overview = {
  pue: 1.18,
  cue: 0.24,
  coolingLoadKw: 412,
  itLoadKw: 2298,
  racks: [
    { id: 'R-01', temp: 21.4 }, { id: 'R-02', temp: 22.1 }, { id: 'R-03', temp: 21.8 }, { id: 'R-04', temp: 22.6 },
    { id: 'R-05', temp: 23.0 }, { id: 'R-06', temp: 21.9 }, { id: 'R-07', temp: 22.4 }, { id: 'R-08', temp: 23.3 },
    { id: 'R-09', temp: 22.0 }, { id: 'R-10', temp: 21.7 }, { id: 'R-11', temp: 22.8 }, { id: 'R-12', temp: 23.5 },
    { id: 'R-13', temp: 22.2 }, { id: 'R-14', temp: 29.4 }, { id: 'R-15', temp: 22.6 }, { id: 'R-16', temp: 21.5 },
  ],
  crah: [
    { id: 'CRAH-01', returnTemp: 18.2 }, { id: 'CRAH-02', returnTemp: 18.4 },
    { id: 'CRAH-03', returnTemp: 18.1 }, { id: 'CRAH-04', returnTemp: 23.8 },
  ],
  alerts: [
    { id: 'a1', title: 'RACK-14 intake exceedance', detail: 'Intake 29.4°C, +2.4°C over the 27.0°C ceiling.' },
    { id: 'a2', title: 'CRAH-04 fan speed', detail: 'Running at elevated RPM to compensate for Hall B zone load.' },
  ],
}
