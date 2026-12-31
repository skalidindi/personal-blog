type Place = { name: string; lat: number; lon: number; region?: string };
type Trip = {
  date: string;
  country: string;
  code: string;
  continent: string;
  title?: string;
  places: Place[];
};
export const trips: Trip[] = [
  {
    date: "Sep 2017",
    country: "United States",
    code: "USA",
    continent: "North America",
    places: [
      {
        name: "Seattle",
        lon: -122.33,
        lat: 47.61,
        region: "Washington",
      },
    ],
  },
  {
    date: "Jul 2018",
    country: "United States",
    code: "USA",
    continent: "North America",
    places: [
      {
        name: "Yellowstone National Park",
        lon: -110.55,
        lat: 44.55,
        region: "Wyoming",
      },
    ],
  },
  {
    date: "Feb 2020",
    country: "Maldives",
    code: "MDV",
    continent: "Asia",
    places: [
      {
        name: "Milaidhoo Island",
        lon: 73.128,
        lat: 5.267,
      },
    ],
  },
  {
    date: "Apr 2021",
    country: "New Zealand",
    code: "NZL",
    continent: "Oceania",
    places: [
      {
        name: "Wānaka",
        lon: 169.14,
        lat: -44.7,
      },
      {
        name: "Queenstown",
        lon: 168.66,
        lat: -45.03,
      },
    ],
  },
  {
    date: "Jul 2021",
    country: "United States",
    code: "USA",
    continent: "North America",
    places: [
      {
        name: "San Diego",
        lon: -117.16,
        lat: 32.72,
        region: "California",
      },
    ],
  },
  {
    date: "Nov 2021",
    country: "United States",
    code: "USA",
    continent: "North America",
    places: [
      {
        name: "Maui",
        lon: -156.33,
        lat: 20.8,
        region: "Hawaii",
      },
    ],
  },
  {
    date: "May 2022",
    country: "United States",
    code: "USA",
    continent: "North America",
    places: [
      {
        name: "Santa Cruz",
        lon: -122.03,
        lat: 36.97,
        region: "California",
      },
    ],
  },
  {
    date: "Sep 2022",
    country: "Morocco",
    code: "MAR",
    continent: "Africa",
    places: [
      {
        name: "Marrakech",
        lon: -7.98,
        lat: 31.63,
      },
      {
        name: "Fez",
        lon: -5,
        lat: 34.03,
      },
    ],
  },
  {
    date: "Sep 2022",
    country: "Italy",
    code: "ITA",
    continent: "Europe",
    places: [
      {
        name: "Tuscany",
        lon: 11.25,
        lat: 43.45,
      },
      {
        name: "Manarola",
        lon: 9.73,
        lat: 44.11,
      },
      {
        name: "Rome",
        lon: 12.5,
        lat: 41.9,
      },
      {
        name: "Naples",
        lon: 14.27,
        lat: 40.85,
      },
      {
        name: "Positano",
        lon: 14.48,
        lat: 40.63,
      },
    ],
  },
  {
    date: "Nov 2022",
    country: "Japan",
    code: "JPN",
    continent: "Asia",
    places: [
      {
        name: "Kyoto",
        lon: 135.77,
        lat: 35.01,
      },
      {
        name: "Osaka",
        lon: 135.5,
        lat: 34.69,
      },
      {
        name: "Tokyo",
        lon: 139.69,
        lat: 35.68,
      },
    ],
  },
  {
    date: "Dec 2022",
    country: "Vietnam",
    code: "VNM",
    continent: "Asia",
    places: [
      {
        name: "Hạ Long Bay",
        lon: 107.18,
        lat: 20.91,
      },
      {
        name: "Đà Nẵng",
        lon: 108.2,
        lat: 16.05,
      },
      {
        name: "Ho Chi Minh City",
        lon: 106.7,
        lat: 10.78,
      },
      {
        name: "Hanoi",
        lon: 105.85,
        lat: 21.03,
      },
    ],
  },
  {
    date: "Jan 2023",
    country: "Indonesia",
    code: "IDN",
    continent: "Asia",
    places: [
      {
        name: "Bali",
        lon: 115.19,
        lat: -8.34,
      },
      {
        name: "Gili Trawangan",
        lon: 116.04,
        lat: -8.35,
      },
    ],
  },
  {
    date: "Jun 2023",
    country: "United States",
    code: "USA",
    continent: "North America",
    places: [
      {
        name: "Los Angeles",
        lon: -118.24,
        lat: 34.05,
        region: "California",
      },
    ],
  },
  {
    date: "Aug 2023",
    country: "Jordan",
    code: "JOR",
    continent: "Asia",
    places: [
      {
        name: "Amman",
        lon: 35.93,
        lat: 31.95,
      },
      {
        name: "Petra",
        lon: 35.44,
        lat: 30.33,
      },
      {
        name: "Wadi Rum",
        lon: 35.42,
        lat: 29.58,
      },
      {
        name: "Dead Sea",
        lon: 35.57,
        lat: 31.72,
      },
    ],
  },
  {
    date: "Aug 2023",
    country: "Türkiye",
    code: "TUR",
    continent: "Asia",
    places: [
      {
        name: "Göreme",
        lon: 34.83,
        lat: 38.64,
      },
      {
        name: "Bodrum",
        lon: 27.43,
        lat: 37.03,
      },
      {
        name: "Istanbul",
        lon: 28.98,
        lat: 41.01,
      },
    ],
  },
  {
    date: "Aug 2023",
    country: "Egypt",
    code: "EGY",
    continent: "Africa",
    places: [
      {
        name: "Cairo",
        lon: 31.24,
        lat: 30.04,
      },
    ],
  },
  {
    date: "Sep 2023",
    country: "Canada",
    code: "CAN",
    continent: "North America",
    places: [
      {
        name: "Banff",
        lon: -115.57,
        lat: 51.18,
      },
    ],
  },
  {
    date: "Nov 2023",
    country: "Peru",
    code: "PER",
    continent: "South America",
    places: [
      {
        name: "Lima",
        lon: -77.04,
        lat: -12.05,
      },
      {
        name: "Cusco",
        lon: -71.97,
        lat: -13.52,
      },
      {
        name: "Machu Picchu",
        lon: -72.545,
        lat: -13.163,
      },
    ],
  },
  {
    date: "Dec 2023",
    country: "New Zealand",
    code: "NZL",
    continent: "Oceania",
    places: [
      {
        name: "Auckland",
        lon: 174.76,
        lat: -36.85,
      },
    ],
  },
  {
    date: "Dec 2023",
    country: "Fiji",
    code: "FJI",
    continent: "Oceania",
    places: [
      {
        name: "Nadi",
        lon: 177.42,
        lat: -17.8,
      },
    ],
  },
  {
    date: "Mar 2024",
    country: "Brazil",
    code: "BRA",
    continent: "South America",
    places: [
      {
        name: "Rio de Janeiro",
        lon: -43.17,
        lat: -22.91,
      },
    ],
  },
  {
    date: "Apr 2024",
    country: "New Zealand",
    code: "NZL",
    continent: "Oceania",
    places: [
      {
        name: "Auckland",
        lon: 174.76,
        lat: -36.85,
      },
    ],
  },
  {
    date: "May 2024",
    country: "Colombia",
    code: "COL",
    continent: "South America",
    places: [
      {
        name: "Cartagena",
        lon: -75.51,
        lat: 10.39,
      },
    ],
  },
  {
    date: "May 2024",
    country: "Panama",
    code: "PAN",
    continent: "North America",
    places: [
      {
        name: "Panama City",
        lon: -79.52,
        lat: 8.98,
      },
    ],
  },
  {
    date: "May 2024",
    country: "Guatemala",
    code: "GTM",
    continent: "North America",
    places: [
      {
        name: "Guatemala City",
        lon: -90.51,
        lat: 14.63,
      },
    ],
  },
  {
    date: "May 2024",
    country: "Tanzania",
    code: "TZA",
    continent: "Africa",
    places: [
      {
        name: "Serengeti National Park",
        lon: 34.83,
        lat: -2.33,
      },
    ],
  },
  {
    date: "May 2024",
    country: "Kenya",
    code: "KEN",
    continent: "Africa",
    places: [
      {
        name: "Nairobi",
        lon: 36.82,
        lat: -1.29,
      },
    ],
  },
  {
    date: "Jun 2024",
    country: "United States",
    code: "USA",
    continent: "North America",
    places: [
      {
        name: "Zion National Park",
        lon: -113,
        lat: 37.3,
        region: "Utah",
      },
      {
        name: "Bryce Canyon National Park",
        lon: -112.17,
        lat: 37.59,
        region: "Utah",
      },
    ],
    title: "Utah",
  },
  {
    date: "Dec 2024",
    country: "India",
    code: "IND",
    continent: "Asia",
    places: [
      {
        name: "Hyderabad",
        lon: 78.49,
        lat: 17.39,
      },
    ],
  },
  {
    date: "Jul 2025",
    country: "United States",
    code: "USA",
    continent: "North America",
    places: [
      {
        name: "Jackson",
        lon: -110.762,
        lat: 43.48,
        region: "Wyoming",
      },
    ],
  },
  {
    date: "Nov 2025",
    country: "United States",
    code: "USA",
    continent: "North America",
    places: [
      {
        name: "Carmel-by-the-Sea",
        lon: -121.92,
        lat: 36.55,
        region: "California",
      },
    ],
  },
  {
    date: "Jan 2026",
    country: "French Polynesia",
    code: "PYF",
    continent: "Oceania",
    places: [
      {
        name: "Papeete",
        lon: -149.57,
        lat: -17.54,
      },
      {
        name: "Bora Bora",
        lon: -151.74,
        lat: -16.5,
      },
    ],
  },
  {
    date: "Jun 2026",
    country: "Brazil",
    code: "BRA",
    continent: "South America",
    places: [
      {
        name: "Rio de Janeiro",
        lon: -43.17,
        lat: -22.91,
      },
    ],
  },
  {
    date: "Nov 2026",
    country: "Australia",
    code: "AUS",
    continent: "Oceania",
    places: [
      {
        name: "Sydney",
        lon: 151.21,
        lat: -33.87,
      },
      {
        name: "Hamilton Island",
        lon: 148.95,
        lat: -20.35,
      },
    ],
  },
  {
    date: "Dec 2026",
    country: "United States",
    code: "USA",
    continent: "North America",
    places: [
      {
        name: "Washington, DC",
        lon: -77.04,
        lat: 38.91,
      },
    ],
  },
  {
    date: "Dec 2026",
    country: "United States",
    code: "USA",
    continent: "North America",
    places: [
      {
        name: "Los Angeles",
        lon: -118.24,
        lat: 34.05,
        region: "California",
      },
    ],
  },
  {
    date: "Now",
    country: "United States",
    code: "USA",
    continent: "North America",
    places: [
      {
        name: "SF Bay Area",
        lon: -122.42,
        lat: 37.77,
        region: "California",
      },
    ],
  },
];
