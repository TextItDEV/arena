import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FieldLabel, IconButton, PrimaryButton, TextField } from './UI';
import type { NewWishInput, Wish, WishCategory } from '../data/types';
import { WISH_CATEGORIES } from '../data/types';
import { colors, radii, spacing, type } from '../theme';

export function WishFormModal({
  visible,
  initialWish,
  linkedCallSessionId,
  onClose,
  onSave,
  onDelete,
}: {
  visible: boolean;
  initialWish?: Wish | null;
  linkedCallSessionId?: string | null;
  onClose: () => void;
  onSave: (input: NewWishInput, existingId?: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}) {
  const insets = useSafeAreaInsets();
  const [itemName, setItemName] = useState('');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState<WishCategory>('Other');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setItemName(initialWish?.itemName ?? '');
    setNotes(initialWish?.notes ?? '');
    setCategory(initialWish?.category ?? 'Other');
    setError(null);
  }, [visible, initialWish]);

  const save = async () => {
    if (!itemName.trim()) {
      setError('Add a wish first so it is easy to find later.');
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await onSave({ itemName: itemName.trim(), notes: notes.trim(), category, callSessionId: linkedCallSessionId ?? initialWish?.callSessionId ?? null }, initialWish?.id);
      onClose();
    } catch {
      setError('That wish could not be saved. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    if (!initialWish || !onDelete) return;
    setIsSaving(true);
    try {
      await onDelete(initialWish.id);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.xl) }]}>
            <View style={styles.handle} />
            <View style={styles.header}>
              <View>
                <Text style={styles.eyebrow}>{initialWish ? 'EDIT WISH' : 'CAPTURE A WISH'}</Text>
                <Text style={styles.title}>{initialWish ? 'Keep it up to date' : 'What did they ask for?'}</Text>
              </View>
              <IconButton icon="close" label="Close" variant="ghost" onPress={onClose} />
            </View>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
              <FieldLabel>Wish or item</FieldLabel>
              <TextField value={itemName} onChangeText={setItemName} placeholder="A red sled, art supplies…" autoFocus={!initialWish} maxLength={80} returnKeyType="next" />

              <View style={styles.formGap} />
              <FieldLabel hint="optional">Notes</FieldLabel>
              <TextField value={notes} onChangeText={setNotes} placeholder="Color, size, why it matters…" multiline maxLength={240} style={styles.notesField} textAlignVertical="top" />

              <View style={styles.formGap} />
              <FieldLabel>Category</FieldLabel>
              <View style={styles.categories}>
                {WISH_CATEGORIES.map((option) => {
                  const active = option === category;
                  return (
                    <Pressable key={option} onPress={() => setCategory(option)} style={[styles.category, active && styles.categoryActive]}>
                      <Text style={[styles.categoryText, active && styles.categoryTextActive]}>{option}</Text>
                    </Pressable>
                  );
                })}
              </View>

              {error ? (
                <View style={styles.errorRow}><Ionicons name="alert-circle-outline" size={17} color={colors.red} /><Text style={styles.errorText}>{error}</Text></View>
              ) : null}

              <PrimaryButton title={initialWish ? 'Save changes' : 'Save to wish list'} icon="checkmark" onPress={save} loading={isSaving} style={styles.saveButton} />
              {initialWish && onDelete ? (
                <Pressable onPress={remove} disabled={isSaving} style={styles.deleteButton}>
                  {isSaving ? <ActivityIndicator size="small" color={colors.red} /> : <Ionicons name="trash-outline" size={17} color={colors.red} />}
                  <Text style={styles.deleteText}>Delete this wish</Text>
                </Pressable>
              ) : null}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(20,36,59,0.56)' },
  keyboard: { justifyContent: 'flex-end' },
  sheet: { maxHeight: '92%', backgroundColor: colors.canvas, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, paddingHorizontal: spacing.xl, paddingTop: spacing.md },
  handle: { width: 42, height: 5, borderRadius: 3, backgroundColor: colors.borderStrong, alignSelf: 'center', marginBottom: spacing.xl },
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.md },
  eyebrow: { ...type.eyebrow, color: colors.red, marginBottom: 5 },
  title: { ...type.title, color: colors.ink },
  form: { paddingTop: spacing.xl, paddingBottom: spacing.lg },
  formGap: { height: spacing.xl },
  notesField: { minHeight: 104, paddingTop: spacing.md },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  category: { paddingHorizontal: 13, paddingVertical: 10, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.paper },
  categoryActive: { borderColor: colors.red, backgroundColor: colors.redSoft },
  categoryText: { color: colors.inkMuted, fontSize: 12, lineHeight: 15, fontWeight: '800' },
  categoryTextActive: { color: colors.red },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: spacing.lg },
  errorText: { flex: 1, color: colors.red, fontSize: 12, lineHeight: 17, fontWeight: '700' },
  saveButton: { marginTop: spacing.xl },
  deleteButton: { minHeight: 46, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 7 },
  deleteText: { color: colors.red, fontSize: 13, fontWeight: '800' },
});
