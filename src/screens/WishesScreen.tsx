import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppBackground, IconButton, PrimaryButton, ScreenHeader, SectionHeading, Tag, ToastBanner } from '../components/UI';
import { useAppData } from '../context/AppDataContext';
import type { Wish } from '../data/types';
import { colors, formatWishDate, radii, shadows, spacing, type } from '../theme';

export function WishesScreen({ onAddWish, onEditWish }: { onAddWish: () => void; onEditWish: (wish: Wish) => void }) {
  const insets = useSafeAreaInsets();
  const { wishes, editWish } = useAppData();
  const [filter, setFilter] = useState<'all' | 'open' | 'fulfilled'>('open');
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const filteredWishes = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return wishes.filter((wish) => {
      const matchesFilter = filter === 'all' || (filter === 'fulfilled' ? wish.fulfilled : !wish.fulfilled);
      const matchesQuery = !normalizedQuery || `${wish.itemName} ${wish.notes} ${wish.category}`.toLowerCase().includes(normalizedQuery);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query, wishes]);

  const openCount = wishes.filter((wish) => !wish.fulfilled).length;
  const fulfilledCount = wishes.filter((wish) => wish.fulfilled).length;

  const toggleFulfilled = async (wish: Wish) => {
    await editWish(wish.id, { fulfilled: !wish.fulfilled });
    setMessage(wish.fulfilled ? 'Moved back to your wish list.' : 'Marked as fulfilled. Nice work.');
    setTimeout(() => setMessage(null), 2400);
  };

  return (
    <AppBackground>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + 110 }]} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          eyebrow="PARENT SPACE"
          title="The wish list"
          subtitle="A calm little place for every request, big or small."
          right={<IconButton icon="add" label="Add a wish" variant="dark" onPress={onAddWish} />}
        />

        <View style={styles.statsCard}>
          <View style={styles.statsMain}>
            <View style={styles.giftCircle}><Ionicons name="gift-outline" size={25} color={colors.red} /></View>
            <View><Text style={styles.statsNumber}>{openCount}</Text><Text style={styles.statsLabel}>still to remember</Text></View>
          </View>
          <View style={styles.statsDivider} />
          <View style={styles.miniStat}><Text style={styles.miniNumber}>{wishes.length}</Text><Text style={styles.miniLabel}>total wishes</Text></View>
          <View style={styles.miniStat}><Text style={[styles.miniNumber, { color: colors.green }]}>{fulfilledCount}</Text><Text style={styles.miniLabel}>fulfilled</Text></View>
        </View>

        {message ? <ToastBanner message={message} /> : null}

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={colors.inkFaint} />
          <TextInput value={query} onChangeText={setQuery} placeholder="Search wishes" placeholderTextColor={colors.inkFaint} style={styles.searchInput} returnKeyType="search" />
          {query ? <Pressable onPress={() => setQuery('')}><Ionicons name="close-circle" size={17} color={colors.inkFaint} /></Pressable> : null}
        </View>

        <View style={styles.filterRow}>
          {[
            { key: 'open' as const, label: 'Open', count: openCount },
            { key: 'all' as const, label: 'All', count: wishes.length },
            { key: 'fulfilled' as const, label: 'Fulfilled', count: fulfilledCount },
          ].map((item) => {
            const active = filter === item.key;
            return <Pressable key={item.key} onPress={() => setFilter(item.key)} style={[styles.filterChip, active && styles.filterChipActive]}><Text style={[styles.filterText, active && styles.filterTextActive]}>{item.label}</Text><Text style={[styles.filterCount, active && styles.filterCountActive]}>{item.count}</Text></Pressable>;
          })}
        </View>

        <SectionHeading title={filter === 'fulfilled' ? 'Wrapped up' : filter === 'all' ? 'Everything' : 'Still sparkling'} action={wishes.length ? 'Tap a wish to edit' : undefined} />

        {filteredWishes.length ? (
          <View style={styles.list}>
            {filteredWishes.map((wish) => <WishCard key={wish.id} wish={wish} onToggle={() => void toggleFulfilled(wish)} onEdit={() => onEditWish(wish)} />)}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}><Ionicons name={query ? 'search-outline' : filter === 'fulfilled' ? 'checkmark-circle-outline' : 'sparkles-outline'} size={28} color={colors.red} /></View>
            <Text style={styles.emptyTitle}>{query ? 'No matching wishes' : filter === 'fulfilled' ? 'Nothing wrapped up yet' : 'Your wish list is waiting'}</Text>
            <Text style={styles.emptyCopy}>{query ? 'Try another word or clear your search.' : 'Capture the little things they mention during a pretend call.'}</Text>
            {!query && filter !== 'fulfilled' ? <PrimaryButton title="Add the first wish" icon="add" onPress={onAddWish} style={styles.emptyButton} /> : null}
          </View>
        )}

        <View style={styles.privacyNote}>
          <Ionicons name="lock-closed-outline" size={15} color={colors.inkFaint} />
          <Text style={styles.privacyText}>Saved locally on this device. Santa Call never uploads your wish list.</Text>
        </View>
      </ScrollView>
    </AppBackground>
  );
}

function WishCard({ wish, onToggle, onEdit }: { wish: Wish; onToggle: () => void; onEdit: () => void }) {
  return (
    <Pressable onPress={onEdit} style={({ pressed }) => [styles.wishCard, pressed && styles.cardPressed, wish.fulfilled && styles.wishCardFulfilled]}>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: wish.fulfilled }} onPress={onToggle} hitSlop={8} style={[styles.checkbox, wish.fulfilled && styles.checkboxChecked]}>
        {wish.fulfilled ? <Ionicons name="checkmark" size={15} color={colors.white} /> : null}
      </Pressable>
      <View style={styles.wishCopy}>
        <Text style={[styles.wishName, wish.fulfilled && styles.wishNameFulfilled]}>{wish.itemName}</Text>
        <View style={styles.wishMeta}>
          <Tag label={wish.category} color={wish.fulfilled ? colors.green : colors.navy} background={wish.fulfilled ? colors.greenSoft : colors.canvas} />
          <Text style={styles.wishDate}>{formatWishDate(wish.updatedAt)}</Text>
        </View>
        {wish.notes ? <Text numberOfLines={2} style={[styles.wishNotes, wish.fulfilled && styles.wishNotesFulfilled]}>{wish.notes}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.inkFaint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.xl },
  statsCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.navy, borderRadius: radii.lg, padding: spacing.lg, marginBottom: spacing.xl, ...shadows.raised },
  statsMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  giftCircle: { width: 49, height: 49, borderRadius: 18, backgroundColor: colors.redSoft, alignItems: 'center', justifyContent: 'center' },
  statsNumber: { color: colors.white, fontSize: 26, lineHeight: 30, fontWeight: '900' },
  statsLabel: { color: 'rgba(255,255,255,0.63)', fontSize: 10, lineHeight: 14, fontWeight: '700' },
  statsDivider: { height: 38, width: 1, backgroundColor: 'rgba(255,255,255,0.17)', marginHorizontal: spacing.md },
  miniStat: { alignItems: 'center', minWidth: 45 },
  miniNumber: { color: colors.gold, fontSize: 18, lineHeight: 23, fontWeight: '900' },
  miniLabel: { color: 'rgba(255,255,255,0.54)', fontSize: 9, lineHeight: 13, fontWeight: '700', marginTop: 2 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.border, borderRadius: radii.sm, paddingHorizontal: spacing.md, marginBottom: spacing.md },
  searchInput: { flex: 1, color: colors.ink, fontSize: 14, fontWeight: '600', paddingVertical: 0 },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: spacing.xxl },
  filterChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: radii.pill, paddingHorizontal: 13, paddingVertical: 9, backgroundColor: 'rgba(255,253,248,0.72)', borderWidth: 1, borderColor: colors.border },
  filterChipActive: { backgroundColor: colors.redSoft, borderColor: colors.red },
  filterText: { color: colors.inkMuted, fontSize: 12, fontWeight: '800' },
  filterTextActive: { color: colors.red },
  filterCount: { color: colors.inkFaint, fontSize: 11, fontWeight: '900' },
  filterCountActive: { color: colors.red },
  list: { gap: spacing.md },
  wishCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, backgroundColor: colors.paper, padding: spacing.lg, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  wishCardFulfilled: { backgroundColor: 'rgba(255,253,248,0.58)' },
  cardPressed: { opacity: 0.76 },
  checkbox: { width: 25, height: 25, borderRadius: 13, borderWidth: 1.5, borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkboxChecked: { backgroundColor: colors.green, borderColor: colors.green },
  wishCopy: { flex: 1 },
  wishName: { color: colors.ink, fontSize: 16, lineHeight: 21, fontWeight: '800' },
  wishNameFulfilled: { color: colors.inkMuted, textDecorationLine: 'line-through' },
  wishMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 7 },
  wishDate: { color: colors.inkFaint, fontSize: 11, fontWeight: '700' },
  wishNotes: { color: colors.inkMuted, fontSize: 12, lineHeight: 17, fontWeight: '600', marginTop: 8 },
  wishNotesFulfilled: { color: colors.inkFaint },
  emptyState: { alignItems: 'center', backgroundColor: 'rgba(255,253,248,0.58)', borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.xxl, paddingVertical: spacing.xxxl },
  emptyIcon: { width: 62, height: 62, borderRadius: 22, backgroundColor: colors.redSoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  emptyTitle: { color: colors.ink, fontSize: 17, lineHeight: 22, fontWeight: '800', textAlign: 'center' },
  emptyCopy: { color: colors.inkMuted, fontSize: 13, lineHeight: 19, fontWeight: '600', textAlign: 'center', marginTop: 7, maxWidth: 270 },
  emptyButton: { minHeight: 48, marginTop: spacing.xl, paddingHorizontal: spacing.lg },
  privacyNote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingVertical: spacing.xxl },
  privacyText: { color: colors.inkFaint, fontSize: 11, lineHeight: 16, fontWeight: '600', textAlign: 'center', flex: 1 },
});
