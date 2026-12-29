export type MenuCategory =
  | "Starters"
  | "Breakfast"
  | "Lunch"
  | "Supper"
  | "Desserts"
  | "Beverages";

export const MENU_CATEGORIES: MenuCategory[] = [
  "Starters",
  "Breakfast",
  "Lunch",
  "Supper",
  "Desserts",
  "Beverages",
];

export interface MenuItem {
  id: string;
  name: string;
  variant: string;
  price: number;
  category: MenuCategory;
  image: string;
  barcode: string;
}

export interface PosCustomer {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  country: string;
  state: string;
  city: string;
  pincode: string;
  joinedDate: string;
  initials: string;
}

export type PosTableStatus = "vacant" | "occupied" | "hold" | "disabled";

export interface PosTable {
  id: string;
  number: number;
  label: string;
  capacity: number;
  status: PosTableStatus;
  activeOrderNumber?: string;
}

export interface CartItem {
  itemId: string;
  name: string;
  variant: string;
  price: number;
  quantity: number;
  discountPercent: number;
}

export interface PosOrder {
  id: string;
  orderNumber: string;
  date: string;
  time: string;
  customerName: string;
  customerCode?: string;
  orderType: "Dine In" | "Takeaway";
  tableLabel?: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paidAmount: number;
  balance: number;
  paymentMode: "Cash" | "Other";
  provider?: string;
  note?: string;
  status: "completed" | "hold" | "offline";
}

export interface SalesSummaryRow {
  id: string;
  date: string;
  cashPayments: number;
  otherPayments: number;
  totalSale: number;
  drawerNote: string;
}

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  // Lunch (matches ui-ux/ Home screen reference)
  {
    id: "m-1",
    name: "Schezwan Egg Noodles",
    variant: "Medium • Half Grilled",
    price: 24.0,
    category: "Lunch",
    image: "/dishes/noodles-egg.svg",
    barcode: "8901001",
  },
  {
    id: "m-2",
    name: "Stir Egg-Fry Udon Noodles",
    variant: "Medium • Spicy",
    price: 26.0,
    category: "Lunch",
    image: "/dishes/udon-stirfry.svg",
    barcode: "8901002",
  },
  {
    id: "m-3",
    name: "Thai Style Fried Noodles",
    variant: "Medium",
    price: 24.0,
    category: "Lunch",
    image: "/dishes/thai-noodles.svg",
    barcode: "8901003",
  },
  {
    id: "m-4",
    name: "Chinese Prawn Spaghetti",
    variant: "Large • Chef Special",
    price: 28.0,
    category: "Lunch",
    image: "/dishes/prawn-spaghetti.svg",
    barcode: "8901004",
  },
  {
    id: "m-5",
    name: "Japanese Soba Noodles",
    variant: "Medium • Broth",
    price: 24.0,
    category: "Lunch",
    image: "/dishes/soba-bowl.svg",
    barcode: "8901005",
  },
  {
    id: "m-6",
    name: "Chilli Garlic Thai Noodles",
    variant: "Medium • Hot",
    price: 24.0,
    category: "Lunch",
    image: "/dishes/spicy-ramen.svg",
    barcode: "8901006",
  },
  {
    id: "m-7",
    name: "Spicy Shrimp Soup",
    variant: "Medium • Half Grilled",
    price: 40.0,
    category: "Lunch",
    image: "/dishes/thai-noodles.svg",
    barcode: "8901007",
  },
  {
    id: "m-8",
    name: "Fried Basil Noodles",
    variant: "Regular",
    price: 25.0,
    category: "Lunch",
    image: "/dishes/noodles-egg.svg",
    barcode: "8901008",
  },
  {
    id: "m-9",
    name: "Wok Tossed Ramen Bowl",
    variant: "Large",
    price: 26.0,
    category: "Lunch",
    image: "/dishes/spicy-ramen.svg",
    barcode: "8901009",
  },
  {
    id: "m-10",
    name: "Crispy Tofu Soba",
    variant: "Vegan • Medium",
    price: 22.0,
    category: "Lunch",
    image: "/dishes/soba-bowl.svg",
    barcode: "8901010",
  },
  {
    id: "m-11",
    name: "Garlic Butter Udon",
    variant: "Regular",
    price: 23.0,
    category: "Lunch",
    image: "/dishes/udon-stirfry.svg",
    barcode: "8901011",
  },
  {
    id: "m-12",
    name: "Seafood Laksa Bowl",
    variant: "Large • Spicy",
    price: 29.0,
    category: "Lunch",
    image: "/dishes/prawn-spaghetti.svg",
    barcode: "8901012",
  },
  // Starters
  {
    id: "s-1",
    name: "Crispy Dimsum Basket",
    variant: "6 Pcs",
    price: 14.0,
    category: "Starters",
    image: "/dishes/thai-noodles.svg",
    barcode: "8902001",
  },
  {
    id: "s-2",
    name: "Spicy Shrimp Broth",
    variant: "Small Bowl",
    price: 16.0,
    category: "Starters",
    image: "/dishes/spicy-ramen.svg",
    barcode: "8902002",
  },
  {
    id: "s-3",
    name: "Sesame Soba Cups",
    variant: "4 Pcs",
    price: 12.0,
    category: "Starters",
    image: "/dishes/soba-bowl.svg",
    barcode: "8902003",
  },
  {
    id: "s-4",
    name: "Garlic Chili Prawns",
    variant: "6 Pcs",
    price: 18.0,
    category: "Starters",
    image: "/dishes/prawn-spaghetti.svg",
    barcode: "8902004",
  },
  // Breakfast
  {
    id: "b-1",
    name: "Soft Egg Ramen",
    variant: "Morning Bowl",
    price: 15.0,
    category: "Breakfast",
    image: "/dishes/noodles-egg.svg",
    barcode: "8903001",
  },
  {
    id: "b-2",
    name: "Udon & Poached Egg",
    variant: "Classic",
    price: 16.5,
    category: "Breakfast",
    image: "/dishes/udon-stirfry.svg",
    barcode: "8903002",
  },
  // Supper
  {
    id: "sup-1",
    name: "Midnight Chili Ramen",
    variant: "Extra Hot",
    price: 27.0,
    category: "Supper",
    image: "/dishes/spicy-ramen.svg",
    barcode: "8904001",
  },
  {
    id: "sup-2",
    name: "Charred Prawn Spaghetti",
    variant: "Large",
    price: 31.0,
    category: "Supper",
    image: "/dishes/prawn-spaghetti.svg",
    barcode: "8904002",
  },
  // Desserts
  {
    id: "d-1",
    name: "Caramel Custard Bowl",
    variant: "Chilled",
    price: 9.5,
    category: "Desserts",
    image: "/dishes/dessert-bowl.svg",
    barcode: "8905001",
  },
  {
    id: "d-2",
    name: "Mango Cream Sundae",
    variant: "Fresh Seasonal",
    price: 11.0,
    category: "Desserts",
    image: "/dishes/dessert-bowl.svg",
    barcode: "8905002",
  },
  // Beverages
  {
    id: "bev-1",
    name: "Citrus Mint Cooler",
    variant: "Iced • 350ml",
    price: 6.5,
    category: "Beverages",
    image: "/dishes/beverage-cup.svg",
    barcode: "8906001",
  },
  {
    id: "bev-2",
    name: "Spiced Peach Iced Tea",
    variant: "Iced • 400ml",
    price: 7.0,
    category: "Beverages",
    image: "/dishes/beverage-cup.svg",
    barcode: "8906002",
  },
];

export const INITIAL_CUSTOMERS: PosCustomer[] = [
  {
    id: "c-1",
    code: "#542845",
    name: "Vincent Lobo",
    email: "vincent.lobo@example.com",
    phone: "+1 854 123 5478",
    address: "42 Market Street",
    country: "United States",
    state: "California",
    city: "San Francisco",
    pincode: "94105",
    joinedDate: "16/02/2020",
    initials: "VL",
  },
  {
    id: "c-2",
    code: "#542846",
    name: "Benjamin Cole",
    email: "ben.cole@gmail.com",
    phone: "+1 415 555 0134",
    address: "118 Pine Avenue",
    country: "United States",
    state: "New York",
    city: "Brooklyn",
    pincode: "11201",
    joinedDate: "16/02/2020",
    initials: "BC",
  },
  {
    id: "c-3",
    code: "#542847",
    name: "Monica Gill",
    email: "monica.gill@gmail.com",
    phone: "+1 415 555 0188",
    address: "90 Sunset Blvd",
    country: "United States",
    state: "California",
    city: "Los Angeles",
    pincode: "90028",
    joinedDate: "18/02/2020",
    initials: "MG",
  },
  {
    id: "c-4",
    code: "#542848",
    name: "Tyler Cox",
    email: "tyler.cox@gmail.com",
    phone: "+1 312 555 0199",
    address: "215 Lake Shore Dr",
    country: "United States",
    state: "Illinois",
    city: "Chicago",
    pincode: "60611",
    joinedDate: "20/02/2020",
    initials: "TC",
  },
  {
    id: "c-5",
    code: "#542849",
    name: "Sakura Sato",
    email: "sakura.sato@gmail.com",
    phone: "+1 206 555 0147",
    address: "814 Capitol Way",
    country: "United States",
    state: "Washington",
    city: "Seattle",
    pincode: "98102",
    joinedDate: "21/02/2020",
    initials: "SS",
  },
];

export const INITIAL_TABLES: PosTable[] = [
  { id: "t-42", number: 42, label: "T42", capacity: 4, status: "vacant" },
  { id: "t-43", number: 43, label: "T43", capacity: 4, status: "vacant" },
  {
    id: "t-45",
    number: 45,
    label: "T45",
    capacity: 6,
    status: "hold",
    activeOrderNumber: "#457841",
  },
  { id: "t-46", number: 46, label: "T46", capacity: 4, status: "vacant" },
  {
    id: "t-47",
    number: 47,
    label: "T47",
    capacity: 6,
    status: "occupied",
    activeOrderNumber: "#457875",
  },
  {
    id: "t-51",
    number: 51,
    label: "T51",
    capacity: 4,
    status: "occupied",
    activeOrderNumber: "#457894",
  },
  { id: "t-52", number: 52, label: "T52", capacity: 2, status: "disabled" },
  { id: "t-53", number: 53, label: "T53", capacity: 2, status: "vacant" },
  {
    id: "t-54",
    number: 54,
    label: "T54",
    capacity: 8,
    status: "vacant",
  },
  {
    id: "t-55",
    number: 55,
    label: "T55",
    capacity: 8,
    status: "hold",
    activeOrderNumber: "#457910",
  },
  { id: "t-56", number: 56, label: "T56", capacity: 2, status: "vacant" },
  { id: "t-57", number: 57, label: "T57", capacity: 6, status: "vacant" },
];

export const INITIAL_CART: CartItem[] = [
  {
    itemId: "m-1",
    name: "Schezwan Egg Noodles",
    variant: "Medium • Half Grilled",
    price: 25.0,
    quantity: 1,
    discountPercent: 0,
  },
  {
    itemId: "m-7",
    name: "Spicy Shrimp Soup",
    variant: "Medium • Half Grilled",
    price: 40.0,
    quantity: 1,
    discountPercent: 0,
  },
  {
    itemId: "m-3",
    name: "Thai Style Fried Noodles",
    variant: "Medium",
    price: 50.0,
    quantity: 1,
    discountPercent: 20,
  },
  {
    itemId: "m-8",
    name: "Fried Basil",
    variant: "Regular",
    price: 75.0,
    quantity: 1,
    discountPercent: 0,
  },
];

export const INITIAL_ORDERS: PosOrder[] = [
  {
    id: "o-1",
    orderNumber: "#0542145",
    date: "28 Feb 2021",
    time: "12:30 PM",
    customerName: "Vincent Lobo",
    customerCode: "#542845",
    orderType: "Dine In",
    tableLabel: "T-34",
    items: [
      {
        itemId: "m-1",
        name: "Schezwan Egg Noodles",
        variant: "Medium • Half Grilled",
        price: 25,
        quantity: 1,
        discountPercent: 0,
      },
      {
        itemId: "m-7",
        name: "Spicy Shrimp Soup",
        variant: "Medium • Half Grilled",
        price: 40,
        quantity: 2,
        discountPercent: 10,
      },
      {
        itemId: "m-8",
        name: "Fried Basil",
        variant: "Regular",
        price: 25,
        quantity: 1,
        discountPercent: 0,
      },
    ],
    subtotal: 200.0,
    tax: 45.0,
    discount: 50.0,
    total: 195.0,
    paidAmount: 195.0,
    balance: 0,
    paymentMode: "Cash",
    status: "completed",
  },
  {
    id: "o-2",
    orderNumber: "#0542144",
    date: "28 Feb 2021",
    time: "11:42 AM",
    customerName: "Benjamin Cole",
    customerCode: "#542846",
    orderType: "Takeaway",
    items: [
      {
        itemId: "m-4",
        name: "Chinese Prawn Spaghetti",
        variant: "Large • Chef Special",
        price: 28,
        quantity: 2,
        discountPercent: 0,
      },
    ],
    subtotal: 56.0,
    tax: 10.0,
    discount: 0,
    total: 66.0,
    paidAmount: 66.0,
    balance: 0,
    paymentMode: "Other",
    provider: "stripe",
    status: "completed",
  },
  {
    id: "o-3",
    orderNumber: "#0542143",
    date: "28 Feb 2021",
    time: "10:15 AM",
    customerName: "Monica Gill",
    customerCode: "#542847",
    orderType: "Dine In",
    tableLabel: "T-47",
    items: [
      {
        itemId: "m-2",
        name: "Stir Egg-Fry Udon Noodles",
        variant: "Medium • Spicy",
        price: 26,
        quantity: 3,
        discountPercent: 0,
      },
      {
        itemId: "bev-1",
        name: "Citrus Mint Cooler",
        variant: "Iced • 350ml",
        price: 6.5,
        quantity: 2,
        discountPercent: 0,
      },
    ],
    subtotal: 91.0,
    tax: 16.0,
    discount: 5.0,
    total: 102.0,
    paidAmount: 102.0,
    balance: 0,
    paymentMode: "Cash",
    status: "completed",
  },
];

export const INITIAL_HELD_ORDERS: PosOrder[] = [
  {
    id: "h-1",
    orderNumber: "#457841",
    date: "28 Feb 2021",
    time: "06:50 PM",
    customerName: "Vincent Lobo",
    orderType: "Dine In",
    tableLabel: "T-34",
    note: "Waiting for friends.",
    items: [
      {
        itemId: "m-1",
        name: "Schezwan Egg Noodles",
        variant: "Medium",
        price: 25,
        quantity: 1,
        discountPercent: 0,
      },
      {
        itemId: "m-7",
        name: "Spicy Shrimp Soup",
        variant: "Medium",
        price: 40,
        quantity: 1,
        discountPercent: 0,
      },
      {
        itemId: "m-8",
        name: "Fried Basil",
        variant: "Regular",
        price: 25,
        quantity: 3,
        discountPercent: 0,
      },
      {
        itemId: "m-3",
        name: "Thai Style Fried Noodles",
        variant: "Medium",
        price: 24,
        quantity: 1,
        discountPercent: 0,
      },
    ],
    subtotal: 164,
    tax: 22,
    discount: 0,
    total: 186,
    paidAmount: 0,
    balance: 186,
    paymentMode: "Cash",
    status: "hold",
  },
  {
    id: "h-2",
    orderNumber: "#457842",
    date: "28 Feb 2021",
    time: "06:50 PM",
    customerName: "Tyler Cox",
    orderType: "Dine In",
    tableLabel: "T-23",
    note: "Extra spicy dipping sauce on the side.",
    items: [
      {
        itemId: "m-1",
        name: "Schezwan Egg Noodles",
        variant: "Medium",
        price: 25,
        quantity: 1,
        discountPercent: 0,
      },
      {
        itemId: "m-8",
        name: "Fried Basil",
        variant: "Regular",
        price: 25,
        quantity: 3,
        discountPercent: 0,
      },
      {
        itemId: "m-3",
        name: "Thai Style Fried Noodles",
        variant: "Medium",
        price: 24,
        quantity: 1,
        discountPercent: 0,
      },
    ],
    subtotal: 124,
    tax: 15,
    discount: 0,
    total: 139,
    paidAmount: 0,
    balance: 139,
    paymentMode: "Cash",
    status: "hold",
  },
];

export const INITIAL_OFFLINE_ORDERS: PosOrder[] = [
  {
    id: "off-1",
    orderNumber: "#4587198751",
    date: "28 Feb 2021",
    time: "12:30 PM",
    customerName: "Vincent Lobo",
    orderType: "Dine In",
    tableLabel: "T-34",
    items: [
      {
        itemId: "m-1",
        name: "Schezwan Egg Noodles",
        variant: "Medium",
        price: 25,
        quantity: 1,
        discountPercent: 0,
      },
      {
        itemId: "m-7",
        name: "Spicy Shrimp Soup",
        variant: "Medium • Half Grilled",
        price: 40,
        quantity: 1,
        discountPercent: 10,
      },
      {
        itemId: "m-8",
        name: "Fried Basil",
        variant: "Regular",
        price: 25,
        quantity: 1,
        discountPercent: 0,
      },
    ],
    subtotal: 200,
    tax: 45,
    discount: 50,
    total: 195,
    paidAmount: 195,
    balance: 0,
    paymentMode: "Cash",
    status: "offline",
  },
  {
    id: "off-2",
    orderNumber: "#4587198752",
    date: "28 Feb 2021",
    time: "12:48 PM",
    customerName: "Sakura Sato",
    orderType: "Takeaway",
    items: [
      {
        itemId: "m-5",
        name: "Japanese Soba Noodles",
        variant: "Medium • Broth",
        price: 24,
        quantity: 2,
        discountPercent: 0,
      },
    ],
    subtotal: 48,
    tax: 8,
    discount: 0,
    total: 56,
    paidAmount: 56,
    balance: 0,
    paymentMode: "Cash",
    status: "offline",
  },
];

export const INITIAL_SALES_HISTORY: SalesSummaryRow[] = [
  {
    id: "sh-1",
    date: "28 Feb 2021",
    cashPayments: 380.0,
    otherPayments: 980.0,
    totalSale: 1360.0,
    drawerNote: "NA",
  },
  {
    id: "sh-2",
    date: "27 Feb 2021",
    cashPayments: 420.0,
    otherPayments: 1120.0,
    totalSale: 1540.0,
    drawerNote: "Balanced",
  },
  {
    id: "sh-3",
    date: "26 Feb 2021",
    cashPayments: 310.0,
    otherPayments: 840.0,
    totalSale: 1150.0,
    drawerNote: "NA",
  },
  {
    id: "sh-4",
    date: "25 Feb 2021",
    cashPayments: 515.0,
    otherPayments: 1245.0,
    totalSale: 1760.0,
    drawerNote: "Weekend prep",
  },
  {
    id: "sh-5",
    date: "24 Feb 2021",
    cashPayments: 295.0,
    otherPayments: 760.0,
    totalSale: 1055.0,
    drawerNote: "NA",
  },
  {
    id: "sh-6",
    date: "23 Feb 2021",
    cashPayments: 360.0,
    otherPayments: 920.0,
    totalSale: 1280.0,
    drawerNote: "NA",
  },
];

export interface ReportMetricSeries {
  title: string;
  value: string;
  delta: string;
  positive: boolean;
  points: number[];
  labels: string[];
}

export const REPORTS_DATA: Record<"Day" | "Week" | "Month", ReportMetricSeries[]> = {
  Day: [
    {
      title: "Gross Revenue",
      value: "$1,420",
      delta: "+12%",
      positive: true,
      points: [120, 210, 180, 340, 290, 420, 380],
      labels: ["10a", "12p", "2p", "4p", "6p", "8p", "10p"],
    },
    {
      title: "Net Revenue",
      value: "$1,115",
      delta: "+9%",
      positive: true,
      points: [90, 170, 145, 260, 225, 330, 300],
      labels: ["10a", "12p", "2p", "4p", "6p", "8p", "10p"],
    },
    {
      title: "Average Order Value",
      value: "$48",
      delta: "+6%",
      positive: true,
      points: [32, 41, 38, 46, 51, 49, 48],
      labels: ["10a", "12p", "2p", "4p", "6p", "8p", "10p"],
    },
    {
      title: "Average Item Per Order",
      value: "4",
      delta: "-2%",
      positive: false,
      points: [3, 4, 5, 4, 4, 3, 4],
      labels: ["10a", "12p", "2p", "4p", "6p", "8p", "10p"],
    },
    {
      title: "Orders",
      value: "32",
      delta: "+14%",
      positive: true,
      points: [3, 7, 5, 4, 6, 9, 4],
      labels: ["10a", "12p", "2p", "4p", "6p", "8p", "10p"],
    },
    {
      title: "Discounts",
      value: "$85",
      delta: "-4%",
      positive: false,
      points: [8, 12, 10, 15, 11, 16, 13],
      labels: ["10a", "12p", "2p", "4p", "6p", "8p", "10p"],
    },
  ],
  Week: [
    {
      title: "Gross Revenue",
      value: "$8,658",
      delta: "+20%",
      positive: true,
      points: [820, 1150, 980, 1320, 1480, 1640, 1268],
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },
    {
      title: "Net Revenue",
      value: "$4,658",
      delta: "+16%",
      positive: true,
      points: [440, 620, 560, 710, 820, 890, 618],
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },
    {
      title: "Average Order Value",
      value: "$120",
      delta: "+24%",
      positive: true,
      points: [85, 96, 110, 105, 128, 134, 120],
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },
    {
      title: "Average Item Per Order",
      value: "6",
      delta: "-5%",
      positive: false,
      points: [7, 6, 6, 7, 5, 6, 5],
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },
    {
      title: "Orders",
      value: "286",
      delta: "+18%",
      positive: true,
      points: [28, 36, 33, 42, 48, 56, 43],
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },
    {
      title: "Discounts",
      value: "$245",
      delta: "-3%",
      positive: false,
      points: [28, 32, 40, 35, 38, 42, 30],
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },
  ],
  Month: [
    {
      title: "Gross Revenue",
      value: "$34,920",
      delta: "+22%",
      positive: true,
      points: [6800, 8200, 9100, 10820],
      labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
    },
    {
      title: "Net Revenue",
      value: "$22,410",
      delta: "+19%",
      positive: true,
      points: [4400, 5100, 5800, 7110],
      labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
    },
    {
      title: "Average Order Value",
      value: "$108",
      delta: "+11%",
      positive: true,
      points: [94, 101, 105, 108],
      labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
    },
    {
      title: "Average Item Per Order",
      value: "5.4",
      delta: "+4%",
      positive: true,
      points: [5.0, 5.2, 5.5, 5.4],
      labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
    },
    {
      title: "Orders",
      value: "1,124",
      delta: "+15%",
      positive: true,
      points: [240, 268, 294, 322],
      labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
    },
    {
      title: "Discounts",
      value: "$940",
      delta: "-7%",
      positive: false,
      points: [260, 240, 230, 210],
      labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
    },
  ],
};
