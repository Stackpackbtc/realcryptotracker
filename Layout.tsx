export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  total_volume: number;
  circulating_supply: number;
  sparkline_in_7d?: { price: number[] };
}

export async function getTopCoins(limit = 100): Promise<Coin[]> {
  try {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=true&price_change_percentage=24h`
    );
    if (!response.ok) throw new Error("Failed to fetch market data");
    return await response.json();
  } catch (error) {
    console.error("Crypto API Error:", error);
    return [];
  }
}

export async function getCoinHistory(id: string, days = 7) {
  try {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=usd&days=${days}`
    );
    if (!response.ok) throw new Error("Failed to fetch history");
    const data = await response.json();
    return data.prices.map(([time, price]: [number, number]) => ({
      time,
      price,
    }));
  } catch (error) {
    console.error("History API Error:", error);
    return [];
  }
}
