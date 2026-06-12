import React, { useState, useRef, useCallback, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TextInput, 
  Pressable, 
  Animated, 
  KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../theme/colors';
import Header from '../components/Header';
import AnimatedButton from '../components/AnimatedButton';
import { createComplaint } from '../services/api';
import { emitBooking } from '../socketService';

const COMPLAINT_TYPES = [
  { key: 'Payment Failure', emoji: '💳', priority: 'Critical' },
  { key: 'Ticket Cancellation', emoji: '🎟️', priority: 'Critical' },
  { key: 'Refund Request', emoji: '💰', priority: 'Critical' },
  { key: 'Seat Issue', emoji: '💺', priority: 'Medium' },
  { key: 'App Bug', emoji: '🐛', priority: 'Medium' },
  { key: 'Food Quality', emoji: '🍔', priority: 'Medium' },
  { key: 'General Inquiry', emoji: '❓', priority: 'Low' },
  { key: 'Feedback', emoji: '📝', priority: 'Low' },
];

export default function SupportScreen({ route }) {
  const { userName, userTier } = route.params || { userName: 'User', userTier: 'Regular' };
  const [selectedType, setSelectedType] = useState(null);
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submittedTickets, setSubmittedTickets] = useState([]);
  const successAnim = useRef(new Animated.Value(0)).current;

  const handleSubmit = async () => {
    if (!selectedType) return;

    const newComplaint = {
      complaintId: 'C' + Math.floor(Math.random() * 9000),
      userName,
      complaintType: selectedType,
      description,
      priority: selectedType === 'Payment Failure' ? 1 : 3,
      status: 'Open',
      submittedAt: new Date().toLocaleTimeString(),
    };

    await createComplaint(newComplaint);
    
    // Realtime notification
    emitBooking({
      type: 'NEW_COMPLAINT',
      data: newComplaint
    });

    setSubmittedTickets((prev) => [newComplaint, ...prev]);
    setSelectedType(null);
    setDescription('');
    setSubmitted(true);

    Animated.sequence([
      Animated.spring(successAnim, { toValue: 1, friction: 4, tension: 100, useNativeDriver: true }),
      Animated.delay(2000),
      Animated.timing(successAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setSubmitted(false));
  };

  return (
    <View style={styles.container}>
      <Header
        title="🎧 Support"
        subtitle="Submit tickets — Priority scheduling"
        userName={userName}
        userTier={userTier}
      />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Issue Type</Text>
            <View style={styles.typeGrid}>
              {COMPLAINT_TYPES.map((type) => (
                <Pressable
                  key={type.key}
                  onPress={() => setSelectedType(type.key)}
                  style={[styles.typeCard, selectedType === type.key && { borderColor: Colors.secondary }]}
                >
                  <Text style={styles.typeEmoji}>{type.emoji}</Text>
                  <Text style={styles.typeLabel}>{type.key}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {selectedType && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Additional Details</Text>
              <TextInput
                style={styles.textArea}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe your issue..."
                multiline
              />
              <AnimatedButton title="Submit Ticket" onPress={handleSubmit} />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  flex: { flex: 1 },
  scroll: { flex: 1 },
  section: { paddingHorizontal: 20, marginBottom: 16 },
  sectionTitle: { color: Colors.text, fontSize: 18, fontWeight: '800', marginBottom: 14 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeCard: { backgroundColor: Colors.bgCard, borderRadius: 14, padding: 14, width: '47%', borderWidth: 2, borderColor: Colors.border, alignItems: 'center' },
  typeEmoji: { fontSize: 28, marginBottom: 6 },
  typeLabel: { color: Colors.textSecondary, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  textArea: { backgroundColor: Colors.bgInput, borderRadius: 14, padding: 14, color: Colors.text, minHeight: 100, marginBottom: 12, borderWidth: 1, borderColor: Colors.border },
});