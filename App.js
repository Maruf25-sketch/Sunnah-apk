import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import moment from "moment";

// Data storage
const SUNNAH_DATA = {
  habits: [
    { id: "1", name: "মিসওয়াক", icon: "toothbrush" },
    { id: "2", name: "ডান হাতে খাওয়া", icon: "hand-right" },
    { id: "3", name: "সালাম দেওয়া", icon: "hand-peace" },
    { id: "4", name: "প্রথম কাতারে নামাজ", icon: "mosque" },
    { id: "5", name: "ঘুমানোর সূরা", icon: "moon-waning-crescent" },
    { id: "6", name: "ওজু করা", icon: "water" },
    { id: "7", name: "সদা হাসি মুখে থাকা", icon: "emoticon-happy" },
    { id: "8", name: "বাঁ হাতে খাওয়া", icon: "hand-left" },
    { id: "9", name: "হাত ধোয়া নামাজের আগে", icon: "hand-water" },
    { id: "10", name: "রাসূলের সালাম পাঠানো", icon: "send" },
  ],
  dailyTips: [
    {
      id: "1",
      arabic:
        "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ",
      bangla:
        "আল্লাহর নামে, আমি আল্লাহর উপর ভরসা করলাম। শক্তি ও ক্ষমতা কেবল আল্লাহরই।",
      context: "ঘর থেকে বের হওয়ার দোয়া",
    },
    {
      id: "2",
      arabic: "بِسْمِ اللَّهِ وَعَلَى بَرَكَةِ اللَّهِ",
      bangla: "আল্লাহর নামে ও আল্লাহর বরকতে শুরু করছি।",
      context: "খাওয়ার আগে",
    },
    {
      id: "3",
      arabic:
        "اللَّهُ أَكْبَرُ، اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْأَمْنِ وَالْإِيمَانِ",
      bangla:
        "আল্লাহ মহান, হে আল্লাহ! আমাদের জন্য এই চাঁদকে নিরাপত্তা ও ঈমানের সাথে আনো।",
      context: "চাঁদ দেখার দোয়া",
    },
  ],

  forgottenSunnahs: [
    {
      id: "1",
      text: "খাবার শেষে আঙুল চাটা",
      note: "রাসূলুল্লাহ (সা.) খাবার শেষে আঙুল চেটে খেতেন বরকতের জন্য।",
    },
    {
      id: "2",
      text: "ডান পা দিয়ে জুতা পরা",
      note: "প্রথমে ডান পা, পরে বাম পা - এটি নবীর সুন্নাহ।",
    },
    {
      id: "3",
      text: "হাঁচির জবাব দেওয়া",
      note: "'আলহামদুলিল্লাহ' বললে 'ইয়ারহামুকাল্লাহ' বলা সুন্নাহ।",
    },
  ],
  mazhabExplanations: {
    1: {
      hanafi: "হানাফি: মিসওয়াক সুন্নাত, ওজু করার সময় মুখ-হাত ধোয়া আবশ্যক।",
      shafi: "শাফিঈ: ফরজ নামাজের আগে মুস্তাহাব, হাত ধোয়া ও মুখ ধোয়া সুন্নত।",
      maliki: "মালিকি: প্রতিবার ওজুর সময় মুখ ও হাত পরিষ্কার রাখা জরুরি।",
      hanbali: "হাম্বলি: প্রতিদিন ৫ বার ওজু করা, নামাজের আগে সুন্নত পালন।",
    },
  },
  hadithExplanations: {
    1: {
      text: "حضرت ابو হারায়া থেকে বর্ণিত, রাসূলুল্লাহ (সা:) বলেছেন: 'মিসওয়াক মুখ পরিষ্কার রাখার জন্য সুন্নাহ।'",
      reference: "সহীহ বুখারী ২৩৩১",
    },
    2: {
      text: "রাসূলুল্লাহ (সা:) বলেছেন: 'ডান হাতে খাবার খাও, বাম হাতে খাবার খিও না।'",
      reference: "সহীহ মুসলিম ২০৯৯",
    },
    3: {
      text: "সালাম দেওয়া মুমিনদের মাঝে বরকত বৃদ্ধি করে।",
      reference: "সহীহ বুখারী ৬৮২২",
    },
    4: {
      text: "প্রথম কাতারে নামাজ পড়া মুমিনদের জন্য বরকত ও বেশি পুরস্কার।",
      reference: "সহীহ মুসলিম ৬২২",
    },
    5: {
      text: "ঘুমানোর আগে সূরা পড়া মুমিনের জন্য শান্তি এবং রক্ষা করে।",
      reference: "সহীহ বুখারী ৫২৩৮",
    },
  },
  mazhabExplanation: [
    {
      id: "m1",
      title: "মাযহাব কী?",
      content:
        "মাযহাব হলো ইসলামী আইনশাস্ত্রের (ফিকহ) একটি সুসংগঠিত পদ্ধতি। এটি ইসলামের মূল উৎস (কুরআন ও সুন্নাহ) থেকে বিধিবদ্ধ আইন আহরণের একটি পদ্ধতিগত কাঠামো। প্রতিটি মাযহাব ইসলামের মৌলিক নীতির উপর ভিত্তি করে প্রতিষ্ঠিত, কিন্তু কিছু ক্ষেত্রে ব্যাখ্যা ও প্রয়োগে পার্থক্য রয়েছে।",
      reference: "ইসলামী আইনশাস্ত্রের পরিচয় - ড. মুহাম্মদ হাশিম কামালী",
    },
    {
      id: "m2",
      title: "কেন মাযহাব অনুসরণ করবো?",
      content:
        "১) ইসলামী আইনশাস্ত্রের জটিল বিষয়গুলো বিশেষজ্ঞ আলেমদের মাধ্যমে বোঝার জন্য\n২) ধর্মীয় বিধান প্রয়োগে সুসংগঠিত পদ্ধতি অনুসরণের জন্য\n৩) ব্যক্তিগত গবেষণার সীমাবদ্ধতার কারণে নির্ভরযোগ্য উৎস অনুসরণের জন্য\n৪) ইসলামের বিধিবদ্ধ জ্ঞানের ধারাবাহিকতা রক্ষার জন্য",
      reference:
        "আল-মাযহাব: দারূরতুহু ওয়া হুকমুহু - ড. সাইয়েদ মুহাম্মদ নাকিব আল-আত্তাস",
    },
    {
      id: "m3",
      title: "মাযহাব কীভাবে গঠিত হলো?",
      content:
        "মাযহাব গঠনের প্রক্রিয়া:\n১) প্রখ্যাত ইমামগণ (যেমন ইমাম আবু হানিফা, ইমাম মালিক) কুরআন-হাদিস গবেষণার মাধ্যমে ফতোয়া দিতেন\n২) তাদের ছাত্ররা এই ফতোয়াগুলো সংকলন ও বিশ্লেষণ করতেন\n৩) পরবর্তী প্রজন্মের আলেমরা এই শিক্ষাকে পদ্ধতিগত রূপ দেন\n৪) শতাব্দীর পর শতাব্দী ধরে গবেষণা ও পরিমার্জনের মাধ্যমে আজকের মাযহাব পদ্ধতি প্রতিষ্ঠিত হয়েছে",
      reference: "তারীখুল ফিকহিল ইসলামী - ড. ওয়াহবা যুহাইলী",
    },
    {
      id: "m4",
      title: "প্রধান চার মাযহাব",
      content:
        "১) হানাফি: ইমাম আবু হানিফা (রহ.) প্রতিষ্ঠিত, যুক্তি ও বিশ্লেষণপ্রবণ\n২) মালিকি: ইমাম মালিক (রহ.) প্রতিষ্ঠিত, হাদিস ও মদিনার আমলকেন্দ্রিক\n৩) শাফিঈ: ইমাম শাফিঈ (রহ.) প্রতিষ্ঠিত, মধ্যবর্তী পন্থা\n৪) হাম্বলি: ইমাম আহমদ ইবনে হাম্বল (রহ.) প্রতিষ্ঠিত, হাদিসকেন্দ্রিক",
      reference: "আল-মাযহাবুল আরবাআ - আব্দুল কাদের শায়বা আল-হামদ",
    },
  ],
  genderSpecificSunnahs: {
    women: [
      {
        id: "w1",
        title: "হিজাব ও পর্দা",
        content:
          "মহিলাদের জন্য ইসলামে পর্দা করা ফরজ। এটি শালীনতা রক্ষা এবং সম্মান বজায় রাখার জন্য। রাসূল (সা.) বলেছেন, 'মহিলারা যখন বাইরে যায়, তখন তাদের শুধুমাত্র চোখ দেখা উচিত।'",
        reference: "সূরা নূর ২৪:৩১, সহীহ বুখারী",
      },
      {
        id: "w2",
        title: "মাসিক সময়ে ইবাদত",
        content:
          "হায়েয অবস্থায় নামাজ ও রোজা রাখা নিষিদ্ধ, তবে জিকির, দোয়া ও ইলম অর্জন করা যায়। আয়েশা (রা.) বলেছেন, 'আমরা হায়েয অবস্থায় থাকাকালীন রাসূল (সা.) আমাদের কুরআন তিলাওয়াত করতে নিষেধ করতেন না।'",
        reference: "সহীহ মুসলিম ৩০১",
      },
      {
        id: "w3",
        title: "ঘরের ভিতরে নামাজ",
        content:
          "মহিলাদের জন্য ঘরের ভিতরে নামাজ পড়া উত্তম, বিশেষ করে ফরজ নামাজ। রাসূল (সা.) বলেছেন, 'মহিলাদের জন্য সবচেয়ে ভালো মসজিদ হল তাদের ঘরের অভ্যন্তরীণ অংশ।'",
        reference: "সুনানে আবু দাউদ ৫৭০",
      },
    ],
    men: [
      {
        id: "m1",
        title: "জামাতে নামাজ",
        content:
          "পুরুষদের জন্য জামাতে নামাজ পড়া অত্যন্ত গুরুত্বপূর্ণ। রাসূল (সা.) বলেছেন, 'জামাতের নামাজ একাকী নামাজের চেয়ে ২৭ গুণ বেশি ফজিলতপূর্ণ।'",
        reference: "সহীহ বুখারী ৬৪৫",
      },
      {
        id: "m2",
        title: "দাড়ি রাখা",
        content:
          "দাড়ি রাখা পুরুষদের জন্য সুন্নাহ। রাসূল (সা.) বলেছেন, 'তোমরা দাড়ি বড় কর এবং গোঁফ ছোট কর।' দাড়ি রাখা নবী ইব্রাহিম (আ.)-এর সুন্নাতও বটে।",
        reference: "সহীহ বুখারী ৫৮৯২",
      },
      {
        id: "m3",
        title: "পরিবারের দায়িত্ব",
        content:
          "পুরুষদের জন্য পরিবারের আধ্যাত্মিক ও শারীরিক প্রয়োজন মেটানো গুরুত্বপূর্ণ। রাসূল (সা.) বলেছেন, 'তোমাদের মধ্যে সেই ব্যক্তি সর্বোত্তম যে তার পরিবারের নিকট সর্বোত্তম।'",
        reference: "সুনানে তিরমিযী ৩৮৯৫",
      },
    ],
  },
};
const App = () => {
  const [expandedItem, setExpandedItem] = useState(null);

  const toggleItem = (id) => {
    if (expandedItem === id) {
      setExpandedItem(null);
    } else {
      setExpandedItem(id);
    }
  };
  const [habits, setHabits] = useState(
    SUNNAH_DATA.habits.map((h) => ({ ...h, checked: false }))
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMazhab, setSelectedMazhab] = useState(null);

  const [streak, setStreak] = useState(0);
  const [dailyTip, setDailyTip] = useState(SUNNAH_DATA.dailyTips[0]);
  const [forgottenSunnah, setForgottenSunnah] = useState(
    SUNNAH_DATA.forgottenSunnahs[0]
  );
  const [showMazhab, setShowMazhab] = useState(false);
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  // Styles with dark/light mode
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDarkMode ? "#121212" : "#f5f7fa",
      padding: 20, // padding একটু বাড়ালাম
    },
    header: {
      fontSize: 32, // বড় করলাম
      fontWeight: "bold",
      color: isDarkMode ? "#FFD700" : "#2c7873",
      textAlign: "center",
      marginVertical: 25,
      fontFamily: "Roboto",
    },
    section: {
      backgroundColor: isDarkMode ? "#1e1e1e" : "white",
      borderRadius: 12,
      padding: 20, // padding বাড়ালাম
      marginBottom: 25,
      elevation: 4,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 5,
    },
    duaContext: {
      fontSize: 18,
      fontWeight: "bold",
      color: isDarkMode ? "#66fcf1" : "#1e3a8a",
      marginBottom: 4,
    },

    duaArabic: {
      fontSize: 20,
      fontWeight: "600",
      color: isDarkMode ? "#ffffff" : "#0f172a",
      textAlign: "right",
    },

    duaBangla: {
      fontSize: 18,
      color: isDarkMode ? "#cbd5e1" : "#1e293b",
      fontStyle: "italic",
    },

    tipText: {
      fontSize: 18,
      fontWeight: "500",
      color: isDarkMode ? "#caffbf" : "#065f46",
    },

    noteText: {
      fontSize: 16,
      fontStyle: "italic",
      color: isDarkMode ? "#a0aec0" : "#4b5563",
    },
    sectionTitle: {
      fontSize: 27,
      fontWeight: "bold",
      color: isDarkMode ? "#FFD700" : "#14532d",
      marginBottom: 12,
    },

    habitItem: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 14,
      paddingVertical: 10,
      paddingHorizontal: 14,
      backgroundColor: isDarkMode ? "#1f2937" : "#f0fdf4",
      borderRadius: 12,
      borderWidth: 1,
      borderColor: isDarkMode ? "#4b5563" : "#a7f3d0",
    },

    habitText: {
      fontSize: 25, // আগে যদি 16 বা 18 থাকে, এখন 20 করা হয়েছে
      color: isDarkMode ? "#f8fafc" : "#1e293b",
      fontWeight: "500",
      marginLeft: 12,
    },

    hadithExplanations: {
      fontSize: 22, // আগের চাইতে বড় করা হলো
      color: isDarkMode ? "#e5e7eb" : "#1f2937",
      lineHeight: 26,
      marginBottom: 12,
      textAlign: "justify",
      fontWeight: "500",
    },
    badge: {
      backgroundColor: "#e74c3c",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      marginLeft: 12,
    },
    badgeText: {
      color: "white",
      fontSize: 14,
    },
    tipCard: {
      backgroundColor: isDarkMode ? "#2d3436" : "#dfe6e9",
      padding: 20,
      borderRadius: 12,
      marginTop: 12,
    },
    tipText: {
      fontSize: 18, // বড় করলাম
      color: isDarkMode ? "#fff" : "#2d3436",
      lineHeight: 28,
    },
    progressContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 15,
    },
    streakText: {
      fontSize: 20, // বড় করলাম
      fontWeight: "bold",
      color: isDarkMode ? "#FFD700" : "#2c7873",
      marginLeft: 14,
    },
    mazhabCard: {
      backgroundColor: isDarkMode ? "#1b5e20" : "#c8e6c9",
      padding: 20,
      borderRadius: 12,
      marginTop: 12,
    },
    mazhabText: {
      fontSize: 16, // বড় করলাম
      color: isDarkMode ? "#fff" : "#1b5e20",
      marginBottom: 8,
    },

    streakCircle: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: "#FFD700",
      justifyContent: "center",
      alignItems: "center",
    },
    streakNumber: {
      color: "white",
      fontWeight: "bold",
      fontSize: 24,
    },
  });

  // Initialize and check reset
  useEffect(() => {
    const initializeApp = async () => {
      const today = moment().format("YYYY-MM-DD");
      const lastDate = await AsyncStorage.getItem("lastDate");
      const savedHabits = await AsyncStorage.getItem("habits");
      const savedStreak = await AsyncStorage.getItem("streak");

      if (lastDate !== today) {
        await resetDailyData();
      } else if (savedHabits) {
        setHabits(JSON.parse(savedHabits));
      }

      if (savedStreak) setStreak(parseInt(savedStreak));

      // Set daily tip based on day
      const tipIndex = moment().day() % SUNNAH_DATA.dailyTips.length;
      setDailyTip(SUNNAH_DATA.dailyTips[tipIndex]);

      // Set forgotten sunnah
      const sunnahIndex = moment().date() % SUNNAH_DATA.forgottenSunnahs.length;
      setForgottenSunnah(SUNNAH_DATA.forgottenSunnahs[sunnahIndex]);
    };

    initializeApp();
  }, []);

  const resetDailyData = async () => {
    const today = moment().format("YYYY-MM-DD");
    await AsyncStorage.setItem("lastDate", today);
    const resetHabits = habits.map((h) => ({ ...h, checked: false }));
    setHabits(resetHabits);
    await AsyncStorage.setItem("habits", JSON.stringify(resetHabits));
  };

  const toggleHabit = async (id) => {
    const updatedHabits = habits.map((habit) =>
      habit.id === id ? { ...habit, checked: !habit.checked } : habit
    );

    setHabits(updatedHabits);
    await AsyncStorage.setItem("habits", JSON.stringify(updatedHabits));

    // Update streak
    const completed = updatedHabits.filter((h) => h.checked).length;
    if (completed === habits.length) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      await AsyncStorage.setItem("streak", newStreak.toString());
    }
  };

  const completedCount = habits.filter((h) => h.checked).length;
  const progress = completedCount / habits.length;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>দৈনিক সুন্নাহ</Text>

      {/* Streak Counter */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>আপনার স্ট্রিক</Text>
        <View style={styles.progressContainer}>
          <View style={styles.streakCircle}>
            <Text style={styles.streakNumber}>{streak}</Text>
          </View>
          <Text style={styles.streakText}>{streak} দিন ধরে সম্পূর্ণ!</Text>
        </View>
      </View>

      {/* Daily Progress */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          আজকের অগ্রগতি ({completedCount}/{habits.length})
        </Text>
        <ProgressBar progress={progress} />
      </View>

      {/* Sunnah Checklist */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>দৈনিক সুন্নাহ চেকলিস্ট</Text>
        {habits.map((habit) => (
          <TouchableOpacity
            key={habit.id}
            style={styles.habitItem}
            onPress={() => toggleHabit(habit.id)}
          >
            <Icon
              name={habit.icon}
              size={28} // একটু বড় আইকন
              color={habit.checked ? "#2ecc71" : "#bdc3c7"}
            />
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.habitText,
                  habit.checked && {
                    textDecorationLine: "line-through",
                    color: "#7f8c8d",
                  },
                  { fontSize: 18 }, // ফন্ট সাইজ বড়
                ]}
              >
                {habit.name}
              </Text>
              {/* হাদিস বাখ্যা দেখানো */}
              <Text
                style={{
                  fontSize: 14,
                  fontStyle: "italic",
                  color: isDarkMode ? "#bbb" : "#555",
                  marginTop: 2,
                }}
              >
                {SUNNAH_DATA.hadithExplanations[habit.id]?.text}
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: isDarkMode ? "#999" : "#777",
                }}
              >
                {SUNNAH_DATA.hadithExplanations[habit.id]?.reference}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Mazhab Explanation Toggle */}
      <View style={styles.section}>
        <TouchableOpacity
          onPress={() => setShowMazhab(!showMazhab)}
          style={{
            backgroundColor: isDarkMode ? "#27ae60" : "#2ecc71",
            padding: 12,
            borderRadius: 10,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white", fontWeight: "bold" }}>
            {showMazhab ? "লুকিয়ে রাখুন" : "মাযহাব ভিত্তিক ব্যাখ্যা দেখান"}
          </Text>
        </TouchableOpacity>

        {showMazhab && (
          <View style={styles.mazhabCard}>
            <Text style={styles.mazhabText}>
              {SUNNAH_DATA.mazhabExplanations[1].hanafi}
            </Text>
            <Text style={styles.mazhabText}>
              {SUNNAH_DATA.mazhabExplanations[1].shafi}
            </Text>
            <Text style={styles.mazhabText}>
              {SUNNAH_DATA.mazhabExplanations[1].maliki}
            </Text>
            <Text style={styles.mazhabText}>
              {SUNNAH_DATA.mazhabExplanations[1].hanbali}
            </Text>
          </View>
        )}
      </View>

      {/* Forgotten Sunnah */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>যে সুন্নাহ গুলো ভুলে যাই</Text>
        <View>
          {SUNNAH_DATA.forgottenSunnahs.map((item) => (
            <View key={item.id} style={{ marginBottom: 10 }}>
              <Text style={styles.tipText}>• {item.text}</Text>
              <Text style={styles.noteText}>{item.note}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Daily Tip */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>আজকের সুন্নাহ পরামর্শ</Text>
        {SUNNAH_DATA.dailyTips.map((tip) => (
          <View key={tip.id} style={{ marginBottom: 12 }}>
            <Text style={styles.duaContext}>{tip.context}</Text>
            <Text style={styles.duaArabic}>{tip.arabic}</Text>
            <Text style={styles.duaBangla}>{tip.bangla}</Text>
          </View>
        ))}
      </View>

      {/* Mazhab Explanations */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>মাযহাব সংক্রান্ত জ্ঞান</Text>
        {SUNNAH_DATA.mazhabExplanation.map((item) => (
          <View key={item.id} style={{ marginBottom: 15 }}>
            <TouchableOpacity onPress={() => toggleItem(item.id)}>
              <Text style={styles.duaContext}>{item.title}</Text>
            </TouchableOpacity>

            {expandedItem === item.id && (
              <>
                <Text style={styles.duaBangla}>{item.content}</Text>
                <Text style={styles.noteText}>{item.reference}</Text>
              </>
            )}
          </View>
        ))}
      </View>
      {/* Gender Specific Sunnah Tips */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>লিঙ্গভিত্তিক সুন্নাহ পরামর্শ</Text>

        {/* Women's Section */}
        <View style={{ marginBottom: 20 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <Icon name="gender-female" size={24} color="#e91e63" />
            <Text
              style={[styles.duaContext, { marginLeft: 10, color: "#e91e63" }]}
            >
              নারীদের জন্য সুন্নাহ
            </Text>
          </View>

          {SUNNAH_DATA.genderSpecificSunnahs.women.map((item) => (
            <View key={item.id} style={{ marginBottom: 15 }}>
              <TouchableOpacity onPress={() => toggleItem(item.id)}>
                <Text style={[styles.tipText, { fontWeight: "bold" }]}>
                  {item.title}
                </Text>
              </TouchableOpacity>

              {expandedItem === item.id && (
                <>
                  <Text style={styles.duaBangla}>{item.content}</Text>
                  <Text style={styles.noteText}>{item.reference}</Text>
                </>
              )}
            </View>
          ))}
        </View>

        {/* Men's Section */}
        <View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <Icon name="gender-male" size={24} color="#2196f3" />
            <Text
              style={[styles.duaContext, { marginLeft: 10, color: "#2196f3" }]}
            >
              পুরুষদের জন্য সুন্নাহ
            </Text>
          </View>

          {SUNNAH_DATA.genderSpecificSunnahs.men.map((item) => (
            <View key={item.id} style={{ marginBottom: 15 }}>
              <TouchableOpacity onPress={() => toggleItem(item.id)}>
                <Text style={[styles.tipText, { fontWeight: "bold" }]}>
                  {item.title}
                </Text>
              </TouchableOpacity>

              {expandedItem === item.id && (
                <>
                  <Text style={styles.duaBangla}>{item.content}</Text>
                  <Text style={styles.noteText}>{item.reference}</Text>
                </>
              )}
            </View>
          ))}
        </View>
      </View>
      {/* Team Zero Footer Section */}
      <View
        style={[
          styles.section,
          {
            backgroundColor: isDarkMode ? "#1A237E" : "#E8EAF6",
            alignItems: "center",
            paddingVertical: 25,
            paddingBottom: 40,
            marginBottom: 20,
            borderRadius: 15,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 5,
            elevation: 8,
          },
        ]}
      >
        <Text
          style={{
            color: isDarkMode ? "#fff" : "#333",
            fontSize: 18,
            fontWeight: "bold",
          }}
        >
          Develop by Team Zero (0)
        </Text>
      </View>
    </ScrollView>
  );
};

// Simple progress bar without react-native-svg
const ProgressBar = ({ progress }) => {
  return (
    <View
      style={{
        height: 20,
        backgroundColor: "#bdc3c7",
        borderRadius: 10,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          height: 20,
          width: `${progress * 100}%`,
          backgroundColor: "#2ecc71",
        }}
      />
    </View>
  );
};

export default App;
