// Realistic mock subscription database
// In production: replace with Basiq API (AU open banking) or Plaid (US)

export const MOCK_TRANSACTIONS = [
  { id: 1,  name: 'Netflix',         amount: 22.99,  cycle: 'monthly',  category: 'Entertainment', logo: '🎬', color: '#E50914', lastCharge: '2026-06-01', nextCharge: '2026-07-01', status: 'active',   cancelUrl: 'https://netflix.com/cancelplan', difficulty: 'easy' },
  { id: 2,  name: 'Spotify',         amount: 11.99,  cycle: 'monthly',  category: 'Music',         logo: '🎵', color: '#1DB954', lastCharge: '2026-05-28', nextCharge: '2026-06-28', status: 'active',   cancelUrl: 'https://spotify.com/account', difficulty: 'easy' },
  { id: 3,  name: 'Adobe Creative',  amount: 89.99,  cycle: 'monthly',  category: 'Software',      logo: '🎨', color: '#FF0000', lastCharge: '2026-06-03', nextCharge: '2026-07-03', status: 'active',   cancelUrl: 'https://account.adobe.com', difficulty: 'hard' },
  { id: 4,  name: 'Gym Membership',  amount: 49.95,  cycle: 'monthly',  category: 'Health',        logo: '💪', color: '#FF6B35', lastCharge: '2026-06-01', nextCharge: '2026-07-01', status: 'active',   cancelUrl: null, difficulty: 'hard' },
  { id: 5,  name: 'Microsoft 365',   amount: 12.99,  cycle: 'monthly',  category: 'Software',      logo: '📊', color: '#0078D4', lastCharge: '2026-05-15', nextCharge: '2026-06-15', status: 'active',   cancelUrl: 'https://account.microsoft.com', difficulty: 'medium' },
  { id: 6,  name: 'iCloud+',         amount: 4.49,   cycle: 'monthly',  category: 'Storage',       logo: '☁️', color: '#555', lastCharge: '2026-06-05', nextCharge: '2026-07-05', status: 'active',   cancelUrl: 'https://appleid.apple.com', difficulty: 'easy' },
  { id: 7,  name: 'Disney+',         amount: 13.99,  cycle: 'monthly',  category: 'Entertainment', logo: '🏰', color: '#0063E5', lastCharge: '2026-05-22', nextCharge: '2026-06-22', status: 'unused',   cancelUrl: 'https://disneyplus.com/account', difficulty: 'easy' },
  { id: 8,  name: 'Canva Pro',       amount: 19.99,  cycle: 'monthly',  category: 'Software',      logo: '🖼️', color: '#7D2AE8', lastCharge: '2026-06-08', nextCharge: '2026-07-08', status: 'unused',   cancelUrl: 'https://canva.com/settings', difficulty: 'easy' },
  { id: 9,  name: 'YouTube Premium', amount: 18.99,  cycle: 'monthly',  category: 'Entertainment', logo: '▶️', color: '#FF0000', lastCharge: '2026-05-30', nextCharge: '2026-06-30', status: 'active',   cancelUrl: 'https://youtube.com/paid_memberships', difficulty: 'easy' },
  { id: 10, name: 'Dropbox Plus',    amount: 16.99,  cycle: 'monthly',  category: 'Storage',       logo: '📦', color: '#0061FF', lastCharge: '2026-05-18', nextCharge: '2026-06-18', status: 'unused',   cancelUrl: 'https://dropbox.com/account', difficulty: 'medium' },
  { id: 11, name: 'LinkedIn Premium',amount: 64.99,  cycle: 'monthly',  category: 'Professional',  logo: '💼', color: '#0A66C2', lastCharge: '2026-06-01', nextCharge: '2026-07-01', status: 'active',   cancelUrl: 'https://linkedin.com/premium', difficulty: 'medium' },
  { id: 12, name: 'Duolingo Plus',   amount: 9.99,   cycle: 'monthly',  category: 'Education',     logo: '🦜', color: '#58CC02', lastCharge: '2026-04-10', nextCharge: '2026-07-10', status: 'unused',   cancelUrl: 'https://duolingo.com/settings', difficulty: 'easy' },
]

export function calcYearly(amount, cycle) {
  if (cycle === 'yearly') return amount
  if (cycle === 'weekly') return amount * 52
  return amount * 12
}

export function totalMonthly(subs) {
  return subs.reduce((s, sub) => {
    if (sub.cycle === 'yearly') return s + sub.amount / 12
    if (sub.cycle === 'weekly') return s + sub.amount * 4.33
    return s + sub.amount
  }, 0)
}

export function unusedMonthly(subs) {
  return totalMonthly(subs.filter(s => s.status === 'unused'))
}

export const CATEGORIES = ['All', 'Entertainment', 'Music', 'Software', 'Health', 'Storage', 'Professional', 'Education']
