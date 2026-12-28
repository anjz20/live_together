import { Coffee, HandHeart, Heart, LucideIcon, Sparkles } from 'lucide-react-native';

export type GiftKind = 'hug' | 'kiss' | 'hearts' | 'coffee';

export const GIFTS: Record<GiftKind, { title: string; /** Follows the sender's name. */ sent: string; text: string; Icon: LucideIcon }> = {
  hug: { title: 'A warm hug', sent: 'is holding you close', text: 'For when they need you near', Icon: HandHeart },
  kiss: { title: 'A kiss', sent: 'sent you a kiss', text: 'Good morning, good night, or just because', Icon: Heart },
  hearts: { title: 'A sky of hearts', sent: 'filled your sky with hearts', text: 'Too much love for one message', Icon: Sparkles },
  coffee: { title: 'Morning coffee', sent: 'made you a coffee', text: 'The first one of the day, together', Icon: Coffee },
};
export const GIFT_KINDS = Object.keys(GIFTS) as GiftKind[];
