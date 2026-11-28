export interface WorldCurrency {
  code: string;
  name: string;
  countries: string;
  symbol: string;
  decimals: number;
}

// Comprehensive ISO 4217 circulating currencies across all countries and territories
export const WORLD_CURRENCIES: WorldCurrency[] = [
  { code: 'KHR', name: 'Cambodian Riel', countries: 'Cambodia', symbol: '៛', decimals: 0 },
  { code: 'USD', name: 'US Dollar', countries: 'United States, Ecuador, El Salvador, Timor-Leste', symbol: '$', decimals: 2 },
  { code: 'EUR', name: 'Euro', countries: 'Eurozone (20 EU Countries)', symbol: '€', decimals: 2 },
  { code: 'GBP', name: 'British Pound Sterling', countries: 'United Kingdom', symbol: '£', decimals: 2 },
  { code: 'JPY', name: 'Japanese Yen', countries: 'Japan', symbol: '¥', decimals: 0 },
  { code: 'AED', name: 'UAE Dirham', countries: 'United Arab Emirates', symbol: 'د.إ', decimals: 2 },
  { code: 'AFN', name: 'Afghan Afghani', countries: 'Afghanistan', symbol: '؋', decimals: 2 },
  { code: 'ALL', name: 'Albanian Lek', countries: 'Albania', symbol: 'L', decimals: 2 },
  { code: 'AMD', name: 'Armenian Dram', countries: 'Armenia', symbol: '֏', decimals: 2 },
  { code: 'ANG', name: 'Netherlands Antillean Guilder', countries: 'Curaçao, Sint Maarten', symbol: 'ƒ', decimals: 2 },
  { code: 'AOA', name: 'Angolan Kwanza', countries: 'Angola', symbol: 'Kz', decimals: 2 },
  { code: 'ARS', name: 'Argentine Peso', countries: 'Argentina', symbol: '$', decimals: 2 },
  { code: 'AUD', name: 'Australian Dollar', countries: 'Australia, Kiribati, Nauru, Tuvalu', symbol: 'A$', decimals: 2 },
  { code: 'AWG', name: 'Aruban Florin', countries: 'Aruba', symbol: 'ƒ', decimals: 2 },
  { code: 'AZN', name: 'Azerbaijani Manat', countries: 'Azerbaijan', symbol: '₼', decimals: 2 },
  { code: 'BAM', name: 'Bosnia-Herzegovina Convertible Mark', countries: 'Bosnia and Herzegovina', symbol: 'KM', decimals: 2 },
  { code: 'BBD', name: 'Barbadian Dollar', countries: 'Barbados', symbol: 'Bds$', decimals: 2 },
  { code: 'BDT', name: 'Bangladeshi Taka', countries: 'Bangladesh', symbol: '৳', decimals: 2 },
  { code: 'BGN', name: 'Bulgarian Lev', countries: 'Bulgaria', symbol: 'лв', decimals: 2 },
  { code: 'BHD', name: 'Bahraini Dinar', countries: 'Bahrain', symbol: '.د.ب', decimals: 3 },
  { code: 'BIF', name: 'Burundian Franc', countries: 'Burundi', symbol: 'FBu', decimals: 0 },
  { code: 'BMD', name: 'Bermudian Dollar', countries: 'Bermuda', symbol: '$', decimals: 2 },
  { code: 'BND', name: 'Brunei Dollar', countries: 'Brunei', symbol: 'B$', decimals: 2 },
  { code: 'BOB', name: 'Bolivian Boliviano', countries: 'Bolivia', symbol: 'Bs.', decimals: 2 },
  { code: 'BRL', name: 'Brazilian Real', countries: 'Brazil', symbol: 'R$', decimals: 2 },
  { code: 'BSD', name: 'Bahamian Dollar', countries: 'Bahamas', symbol: 'B$', decimals: 2 },
  { code: 'BTN', name: 'Bhutanese Ngultrum', countries: 'Bhutan', symbol: 'Nu.', decimals: 2 },
  { code: 'BWP', name: 'Botswana Pula', countries: 'Botswana', symbol: 'P', decimals: 2 },
  { code: 'BYN', name: 'Belarusian Ruble', countries: 'Belarus', symbol: 'Br', decimals: 2 },
  { code: 'BZD', name: 'Belize Dollar', countries: 'Belize', symbol: 'BZ$', decimals: 2 },
  { code: 'CAD', name: 'Canadian Dollar', countries: 'Canada', symbol: 'CA$', decimals: 2 },
  { code: 'CDF', name: 'Congolese Franc', countries: 'DR Congo', symbol: 'FC', decimals: 2 },
  { code: 'CHF', name: 'Swiss Franc', countries: 'Switzerland, Liechtenstein', symbol: 'CHF', decimals: 2 },
  { code: 'CLP', name: 'Chilean Peso', countries: 'Chile', symbol: '$', decimals: 0 },
  { code: 'CNY', name: 'Chinese Yuan Renminbi', countries: 'China', symbol: '¥', decimals: 2 },
  { code: 'COP', name: 'Colombian Peso', countries: 'Colombia', symbol: '$', decimals: 2 },
  { code: 'CRC', name: 'Costa Rican Colón', countries: 'Costa Rica', symbol: '₡', decimals: 2 },
  { code: 'CUP', name: 'Cuban Peso', countries: 'Cuba', symbol: '₱', decimals: 2 },
  { code: 'CVE', name: 'Cape Verdean Escudo', countries: 'Cape Verde', symbol: '$', decimals: 2 },
  { code: 'CZK', name: 'Czech Koruna', countries: 'Czechia', symbol: 'Kč', decimals: 2 },
  { code: 'DJF', name: 'Djiboutian Franc', countries: 'Djibouti', symbol: 'Fdj', decimals: 0 },
  { code: 'DKK', name: 'Danish Krone', countries: 'Denmark, Faroe Islands, Greenland', symbol: 'kr', decimals: 2 },
  { code: 'DOP', name: 'Dominican Peso', countries: 'Dominican Republic', symbol: 'RD$', decimals: 2 },
  { code: 'DZD', name: 'Algerian Dinar', countries: 'Algeria', symbol: 'د.ج', decimals: 2 },
  { code: 'EGP', name: 'Egyptian Pound', countries: 'Egypt', symbol: 'E£', decimals: 2 },
  { code: 'ERN', name: 'Eritrean Nakfa', countries: 'Eritrea', symbol: 'Nfk', decimals: 2 },
  { code: 'ETB', name: 'Ethiopian Birr', countries: 'Ethiopia', symbol: 'Br', decimals: 2 },
  { code: 'FJD', name: 'Fijian Dollar', countries: 'Fiji', symbol: 'FJ$', decimals: 2 },
  { code: 'FKP', name: 'Falkland Islands Pound', countries: 'Falkland Islands', symbol: '£', decimals: 2 },
  { code: 'GEL', name: 'Georgian Lari', countries: 'Georgia', symbol: '₾', decimals: 2 },
  { code: 'GHS', name: 'Ghanaian Cedi', countries: 'Ghana', symbol: '₵', decimals: 2 },
  { code: 'GIP', name: 'Gibraltar Pound', countries: 'Gibraltar', symbol: '£', decimals: 2 },
  { code: 'GMD', name: 'Gambian Dalasi', countries: 'Gambia', symbol: 'D', decimals: 2 },
  { code: 'GNF', name: 'Guinean Franc', countries: 'Guinea', symbol: 'FG', decimals: 0 },
  { code: 'GTQ', name: 'Guatemalan Quetzal', countries: 'Guatemala', symbol: 'Q', decimals: 2 },
  { code: 'GYD', name: 'Guyanese Dollar', countries: 'Guyana', symbol: 'G$', decimals: 2 },
  { code: 'HKD', name: 'Hong Kong Dollar', countries: 'Hong Kong', symbol: 'HK$', decimals: 2 },
  { code: 'HNL', name: 'Honduran Lempira', countries: 'Honduras', symbol: 'L', decimals: 2 },
  { code: 'HTG', name: 'Haitian Gourde', countries: 'Haiti', symbol: 'G', decimals: 2 },
  { code: 'HUF', name: 'Hungarian Forint', countries: 'Hungary', symbol: 'Ft', decimals: 0 },
  { code: 'IDR', name: 'Indonesian Rupiah', countries: 'Indonesia', symbol: 'Rp', decimals: 0 },
  { code: 'ILS', name: 'Israeli New Shekel', countries: 'Israel, Palestine', symbol: '₪', decimals: 2 },
  { code: 'INR', name: 'Indian Rupee', countries: 'India', symbol: '₹', decimals: 2 },
  { code: 'IQD', name: 'Iraqi Dinar', countries: 'Iraq', symbol: 'ع.د', decimals: 3 },
  { code: 'IRR', name: 'Iranian Rial', countries: 'Iran', symbol: '﷼', decimals: 2 },
  { code: 'ISK', name: 'Icelandic Króna', countries: 'Iceland', symbol: 'kr', decimals: 0 },
  { code: 'JMD', name: 'Jamaican Dollar', countries: 'Jamaica', symbol: 'J$', decimals: 2 },
  { code: 'JOD', name: 'Jordanian Dinar', countries: 'Jordan', symbol: 'JD', decimals: 3 },
  { code: 'KES', name: 'Kenyan Shilling', countries: 'Kenya', symbol: 'KSh', decimals: 2 },
  { code: 'KGS', name: 'Kyrgyzstani Som', countries: 'Kyrgyzstan', symbol: 'сом', decimals: 2 },
  { code: 'KMF', name: 'Comorian Franc', countries: 'Comoros', symbol: 'CF', decimals: 0 },
  { code: 'KPW', name: 'North Korean Won', countries: 'North Korea', symbol: '₩', decimals: 2 },
  { code: 'KRW', name: 'South Korean Won', countries: 'South Korea', symbol: '₩', decimals: 0 },
  { code: 'KWD', name: 'Kuwaiti Dinar', countries: 'Kuwait', symbol: 'د.ك', decimals: 3 },
  { code: 'KYD', name: 'Cayman Islands Dollar', countries: 'Cayman Islands', symbol: 'CI$', decimals: 2 },
  { code: 'KZT', name: 'Kazakhstani Tenge', countries: 'Kazakhstan', symbol: '₸', decimals: 2 },
  { code: 'LAK', name: 'Lao Kip', countries: 'Laos', symbol: '₭', decimals: 0 },
  { code: 'LBP', name: 'Lebanese Pound', countries: 'Lebanon', symbol: 'ل.ل', decimals: 2 },
  { code: 'LKR', name: 'Sri Lankan Rupee', countries: 'Sri Lanka', symbol: 'Rs', decimals: 2 },
  { code: 'LRD', name: 'Liberian Dollar', countries: 'Liberia', symbol: 'L$', decimals: 2 },
  { code: 'LSL', name: 'Lesotho Loti', countries: 'Lesotho', symbol: 'L', decimals: 2 },
  { code: 'LYD', name: 'Libyan Dinar', countries: 'Libya', symbol: 'ل.د', decimals: 3 },
  { code: 'MAD', name: 'Moroccan Dirham', countries: 'Morocco', symbol: 'د.م.', decimals: 2 },
  { code: 'MDL', name: 'Moldovan Leu', countries: 'Moldova', symbol: 'L', decimals: 2 },
  { code: 'MGA', name: 'Malagasy Ariary', countries: 'Madagascar', symbol: 'Ar', decimals: 2 },
  { code: 'MKD', name: 'Macedonian Denar', countries: 'North Macedonia', symbol: 'ден', decimals: 2 },
  { code: 'MMK', name: 'Myanmar Kyat', countries: 'Myanmar', symbol: 'K', decimals: 2 },
  { code: 'MNT', name: 'Mongolian Tögrög', countries: 'Mongolia', symbol: '₮', decimals: 2 },
  { code: 'MOP', name: 'Macanese Pataca', countries: 'Macau', symbol: 'MOP$', decimals: 2 },
  { code: 'MRU', name: 'Mauritanian Ouguiya', countries: 'Mauritania', symbol: 'UM', decimals: 2 },
  { code: 'MUR', name: 'Mauritian Rupee', countries: 'Mauritius', symbol: '₨', decimals: 2 },
  { code: 'MVR', name: 'Maldivian Rufiyaa', countries: 'Maldives', symbol: 'Rf', decimals: 2 },
  { code: 'MWK', name: 'Malawian Kwacha', countries: 'Malawi', symbol: 'MK', decimals: 2 },
  { code: 'MXN', name: 'Mexican Peso', countries: 'Mexico', symbol: 'MX$', decimals: 2 },
  { code: 'MYR', name: 'Malaysian Ringgit', countries: 'Malaysia', symbol: 'RM', decimals: 2 },
  { code: 'MZN', name: 'Mozambican Metical', countries: 'Mozambique', symbol: 'MT', decimals: 2 },
  { code: 'NAD', name: 'Namibian Dollar', countries: 'Namibia', symbol: 'N$', decimals: 2 },
  { code: 'NGN', name: 'Nigerian Naira', countries: 'Nigeria', symbol: '₦', decimals: 2 },
  { code: 'NIO', name: 'Nicaraguan Córdoba', countries: 'Nicaragua', symbol: 'C$', decimals: 2 },
  { code: 'NOK', name: 'Norwegian Krone', countries: 'Norway', symbol: 'kr', decimals: 2 },
  { code: 'NPR', name: 'Nepalese Rupee', countries: 'Nepal', symbol: '₨', decimals: 2 },
  { code: 'NZD', name: 'New Zealand Dollar', countries: 'New Zealand, Cook Islands, Niue', symbol: 'NZ$', decimals: 2 },
  { code: 'OMR', name: 'Omani Rial', countries: 'Oman', symbol: 'ر.ع.', decimals: 3 },
  { code: 'PAB', name: 'Panamanian Balboa', countries: 'Panama', symbol: 'B/.', decimals: 2 },
  { code: 'PEN', name: 'Peruvian Sol', countries: 'Peru', symbol: 'S/', decimals: 2 },
  { code: 'PGK', name: 'Papua New Guinean Kina', countries: 'Papua New Guinea', symbol: 'K', decimals: 2 },
  { code: 'PHP', name: 'Philippine Peso', countries: 'Philippines', symbol: '₱', decimals: 2 },
  { code: 'PKR', name: 'Pakistani Rupee', countries: 'Pakistan', symbol: '₨', decimals: 2 },
  { code: 'PLN', name: 'Polish Złoty', countries: 'Poland', symbol: 'zł', decimals: 2 },
  { code: 'PYG', name: 'Paraguayan Guaraní', countries: 'Paraguay', symbol: '₲', decimals: 0 },
  { code: 'QAR', name: 'Qatari Riyal', countries: 'Qatar', symbol: 'ر.ق', decimals: 2 },
  { code: 'RON', name: 'Romanian Leu', countries: 'Romania', symbol: 'lei', decimals: 2 },
  { code: 'RSD', name: 'Serbian Dinar', countries: 'Serbia', symbol: 'дин.', decimals: 2 },
  { code: 'RUB', name: 'Russian Ruble', countries: 'Russia', symbol: '₽', decimals: 2 },
  { code: 'RWF', name: 'Rwandan Franc', countries: 'Rwanda', symbol: 'FRw', decimals: 0 },
  { code: 'SAR', name: 'Saudi Riyal', countries: 'Saudi Arabia', symbol: 'ر.س', decimals: 2 },
  { code: 'SBD', name: 'Solomon Islands Dollar', countries: 'Solomon Islands', symbol: 'SI$', decimals: 2 },
  { code: 'SCR', name: 'Seychellois Rupee', countries: 'Seychelles', symbol: '₨', decimals: 2 },
  { code: 'SDG', name: 'Sudanese Pound', countries: 'Sudan', symbol: '£SD', decimals: 2 },
  { code: 'SEK', name: 'Swedish Krona', countries: 'Sweden', symbol: 'kr', decimals: 2 },
  { code: 'SGD', name: 'Singapore Dollar', countries: 'Singapore', symbol: 'S$', decimals: 2 },
  { code: 'SHP', name: 'Saint Helena Pound', countries: 'Saint Helena', symbol: '£', decimals: 2 },
  { code: 'SLE', name: 'Sierra Leonean Leone', countries: 'Sierra Leone', symbol: 'Le', decimals: 2 },
  { code: 'SOS', name: 'Somali Shilling', countries: 'Somalia', symbol: 'Sh.So.', decimals: 2 },
  { code: 'SRD', name: 'Surinamese Dollar', countries: 'Suriname', symbol: '$', decimals: 2 },
  { code: 'SSP', name: 'South Sudanese Pound', countries: 'South Sudan', symbol: '£', decimals: 2 },
  { code: 'STN', name: 'São Tomé and Príncipe Dobra', countries: 'São Tomé and Príncipe', symbol: 'Db', decimals: 2 },
  { code: 'SYP', name: 'Syrian Pound', countries: 'Syria', symbol: '£S', decimals: 2 },
  { code: 'SZL', name: 'Swazi Lilangeni', countries: 'Eswatini', symbol: 'E', decimals: 2 },
  { code: 'THB', name: 'Thai Baht', countries: 'Thailand', symbol: '฿', decimals: 2 },
  { code: 'TJS', name: 'Tajikistani Somoni', countries: 'Tajikistan', symbol: 'ЅМ', decimals: 2 },
  { code: 'TMT', name: 'Turkmenistani Manat', countries: 'Turkmenistan', symbol: 'T', decimals: 2 },
  { code: 'TND', name: 'Tunisian Dinar', countries: 'Tunisia', symbol: 'د.ت', decimals: 3 },
  { code: 'TOP', name: 'Tongan Paʻanga', countries: 'Tonga', symbol: 'T$', decimals: 2 },
  { code: 'TRY', name: 'Turkish Lira', countries: 'Turkey', symbol: '₺', decimals: 2 },
  { code: 'TTD', name: 'Trinidad and Tobago Dollar', countries: 'Trinidad and Tobago', symbol: 'TT$', decimals: 2 },
  { code: 'TWD', name: 'New Taiwan Dollar', countries: 'Taiwan', symbol: 'NT$', decimals: 2 },
  { code: 'TZS', name: 'Tanzanian Shilling', countries: 'Tanzania', symbol: 'TSh', decimals: 2 },
  { code: 'UAH', name: 'Ukrainian Hryvnia', countries: 'Ukraine', symbol: '₴', decimals: 2 },
  { code: 'UGX', name: 'Ugandan Shilling', countries: 'Uganda', symbol: 'USh', decimals: 0 },
  { code: 'UYU', name: 'Uruguayan Peso', countries: 'Uruguay', symbol: '$U', decimals: 2 },
  { code: 'UZS', name: 'Uzbekistani Som', countries: 'Uzbekistan', symbol: 'soʻm', decimals: 2 },
  { code: 'VES', name: 'Venezuelan Bolívar', countries: 'Venezuela', symbol: 'Bs.S', decimals: 2 },
  { code: 'VND', name: 'Vietnamese Dong', countries: 'Vietnam', symbol: '₫', decimals: 0 },
  { code: 'VUV', name: 'Vanuatu Vatu', countries: 'Vanuatu', symbol: 'VT', decimals: 0 },
  { code: 'WST', name: 'Samoan Tālā', countries: 'Samoa', symbol: 'WS$', decimals: 2 },
  { code: 'XAF', name: 'Central African CFA Franc', countries: 'Cameroon, Chad, Congo, Gabon, Eq. Guinea, CAR', symbol: 'FCFA', decimals: 0 },
  { code: 'XCD', name: 'East Caribbean Dollar', countries: 'Antigua, Dominica, Grenada, St. Lucia, St. Vincent', symbol: 'EC$', decimals: 2 },
  { code: 'XOF', name: 'West African CFA Franc', countries: 'Benin, Burkina Faso, Ivory Coast, Mali, Niger, Senegal, Togo', symbol: 'CFA', decimals: 0 },
  { code: 'XPF', name: 'CFP Franc', countries: 'French Polynesia, New Caledonia, Wallis and Futuna', symbol: '₣', decimals: 0 },
  { code: 'YER', name: 'Yemeni Rial', countries: 'Yemen', symbol: '﷼', decimals: 2 },
  { code: 'ZAR', name: 'South African Rand', countries: 'South Africa', symbol: 'R', decimals: 2 },
  { code: 'ZMW', name: 'Zambian Kwacha', countries: 'Zambia', symbol: 'ZK', decimals: 2 },
  { code: 'ZWL', name: 'Zimbabwean Gold / Dollar', countries: 'Zimbabwe', symbol: 'ZiG', decimals: 2 },
];

const CURRENCY_MAP = new Map(WORLD_CURRENCIES.map((c) => [c.code, c]));

export function findCurrency(code: string): WorldCurrency {
  const upper = (code || 'USD').toUpperCase();
  return (
    CURRENCY_MAP.get(upper) ?? {
      code: upper,
      name: upper,
      countries: 'International',
      symbol: upper,
      decimals: 2,
    }
  );
}

export function isValidCurrencyCode(code: string): boolean {
  return /^[A-Z]{3}$/.test(code) && CURRENCY_MAP.has(code);
}

export function formatWorldCurrency(amount: number, currencyCode: string): string {
  const meta = findCurrency(currencyCode);
  const safeVal = Number.isFinite(amount) ? amount : 0;
  const formattedNumber = safeVal.toLocaleString(undefined, {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  });
  return `${meta.symbol}${meta.symbol.length > 2 ? ' ' : ''}${formattedNumber}`;
}

export function formatPdfCurrency(amount: number, currencyCode: string): string {
  const meta = findCurrency(currencyCode);
  const safeVal = Number.isFinite(amount) ? amount : 0;
  const formattedNumber = safeVal.toLocaleString('en-US', {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  });
  // Use ISO code prefix in PDF so Helvetica renders every world currency (including KHR, THB, VND, etc.) cleanly without missing Unicode glyph boxes
  return `${meta.code} ${formattedNumber}`;
}
