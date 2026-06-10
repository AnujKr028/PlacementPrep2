// ============================================================
// TYPE DEFINITIONS
// ============================================================

export type Category = 'OS' | 'DBMS' | 'CN' | 'CA' | 'Mixed';

export const CATEGORY_LABELS: Record<Category, string> = {
  OS: 'Operating Systems',
  DBMS: 'Database Management',
  CN: 'Computer Networks',
  CA: 'Computer Architecture',
  Mixed: 'Mixed Mode',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  OS: '🖥️',
  DBMS: '🗄️',
  CN: '🌐',
  CA: '⚙️',
  Mixed: '🎲',
};

// 🔥 FIXED HERE
export const CATEGORY_COLORS: Record<
  Category,
  { bg: string; text: string; border: string }
> = {
  OS: {
    bg: "bg-indigo-500/10",
    border: "border-indigo-400/30",
    text: "text-indigo-300"
  },
  DBMS: {
    bg: "bg-green-500/10",
    border: "border-green-400/30",
    text: "text-green-300"
  },
  CN: {
    bg: "bg-blue-500/10",
    border: "border-blue-400/30",
    text: "text-blue-300"
  },
  CA: {
    bg: "bg-yellow-500/10",
    border: "border-yellow-400/30",
    text: "text-yellow-300"
  },
  Mixed: {
    bg: "bg-pink-500/10",
    border: "border-pink-400/30",
    text: "text-pink-300"
  }
};