const MONNAIES = [
  { code: "BTC", nom: "Bitcoin" },
  { code: "ETH", nom: "Ethereum" },
  { code: "BNB", nom: "BNB" },
  { code: "SOL", nom: "Solana" },
  { code: "XRP", nom: "XRP" },
  { code: "ADA", nom: "Cardano" },
  { code: "DOGE", nom: "Dogecoin" },
  { code: "TRX", nom: "TRON" },
  { code: "DOT", nom: "Polkadot" },
  { code: "LINK", nom: "Chainlink" },
  { code: "AVAX", nom: "Avalanche" },
  { code: "LTC", nom: "Litecoin" },
  { code: "BCH", nom: "Bitcoin Cash" },
  { code: "XLM", nom: "Stellar" },
  { code: "ATOM", nom: "Cosmos" },
  { code: "UNI", nom: "Uniswap" },
  { code: "NEAR", nom: "NEAR" },
  { code: "APT", nom: "Aptos" },
  { code: "ARB", nom: "Arbitrum" },
  { code: "OP", nom: "Optimism" },
  { code: "FIL", nom: "Filecoin" },
  { code: "ICP", nom: "Internet Computer" },
  { code: "ETC", nom: "Ethereum Classic" },
  { code: "AAVE", nom: "Aave" },
  { code: "SHIB", nom: "Shiba Inu" }
];

const DEVISES = [
  { code: "EUR", nom: "Euro" },
  { code: "USD", nom: "Dollar" }
];

function nomMonnaie(code) {
  const toutes = MONNAIES.concat(DEVISES);
  for (let i = 0; i < toutes.length; i++) {
    if (toutes[i].code === code) {
      return toutes[i].nom;
    }
  }
  return code;
}
