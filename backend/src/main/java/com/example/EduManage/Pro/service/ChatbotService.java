package com.example.EduManage.Pro.service;

import com.example.EduManage.Pro.model.Student;
import com.example.EduManage.Pro.model.User;
import com.example.EduManage.Pro.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ChatbotService {

    private final StudentRepository studentRepository;
    private final PaymentService paymentService;
    private final StudentService studentService;
    private final ChatbotTrainingData trainingData;
    private final IntentDetector intentDetector;

    // High-Accuracy Keyword Dictionaries
    private final List<String> INTENT_GREETING = List.of("hi", "hello", "hey", "greetings");
    private final List<String> INTENT_ATTENDANCE = List.of("attendance", "present", "absent", "missed", "classes");
    private final List<String> INTENT_PAYMENT = List.of("payment", "pay", "fee", "due", "balance", "cost", "money");
    private final List<String> INTENT_EXAM = List.of("exam", "result", "grade", "marks", "score", "pass", "fail");
    private final List<String> INTENT_SCHEDULE = List.of("schedule", "timetable", "time table", "class today", "time");

    public Map<String, Object> checkProactiveAlerts(User user) {
        Map<String, Object> res = new HashMap<>();
        try {
            if ("STUDENT".equals(user.getRole().name())) {
                Optional<Student> studentOpt = studentRepository.findByUserId(user.getId());
                if (studentOpt.isPresent()) {
                    Map<String, Object> balanceInfo = paymentService.getOutstandingBalance(studentOpt.get().getId());
                    Double pendingBalance = (Double) balanceInfo.get("outstandingAmount");
                    if (pendingBalance != null && pendingBalance > 0) {
                        res.put("alert", "You have pending payments of LKR " + pendingBalance + ". Please settle them soon.");
                        res.put("suggestedActions", List.of("Check Payments", "Ask Support"));
                    }
                }
            }
        } catch (Exception e) {
            // Ignore for background task
        }
        return res;
    }

    public Map<String, Object> processIntent(String query, String username, User user) {
        if (query == null) query = "";
        String text = query.toLowerCase();
        Map<String, Object> resp = new HashMap<>();

        try {
            String userRole = user.getRole().name();

            if (matchesIntent(text, INTENT_GREETING)) {
                String name = (username != null && !username.isBlank()) ? username.split(" ")[0] : "friend";
                resp.put("answer", "Hi " + name + "! \uD83D\uDC4B How can I assist you today? I can help you with attendance, payments, and schedules.");
                resp.put("quickReplies", List.of("Check Attendance", "View Payments"));
                return resp;
            }

            // --- USE TRAINED AI DATASET (Fuzzy Matching) ---
            com.example.EduManage.Pro.dto.QAEntry bestMatch = intentDetector.findBestMatch(text, userRole, trainingData.getDataset());
            
            if (bestMatch != null) {
                String baseAnswer = bestMatch.getAnswer();
                String action = bestMatch.getAction();
                
                if ("FETCH_PAYMENT".equals(action)) {
                    Map<String, Object> paymentData = fetchPaymentBasedOnRole(user, userRole);
                    resp.put("answer", baseAnswer + " \n\n" + paymentData.get("answer"));
                    if (paymentData.containsKey("quickReplies")) resp.put("quickReplies", paymentData.get("quickReplies"));
                    return resp;
                } else if ("FETCH_ATTENDANCE".equals(action)) {
                    Map<String, Object> attData = fetchAttendanceBasedOnRole(user, userRole);
                    resp.put("answer", baseAnswer + " \n\n" + attData.get("answer"));
                    if (attData.containsKey("quickReplies")) resp.put("quickReplies", attData.get("quickReplies"));
                    return resp;
                } else if ("FETCH_EXAM".equals(action)) {
                    Map<String, Object> examData = fetchExamsBasedOnRole(user, userRole);
                    resp.put("answer", baseAnswer + " \n\n" + examData.get("answer"));
                    if (examData.containsKey("quickReplies")) resp.put("quickReplies", examData.get("quickReplies"));
                    return resp;
                } else if ("FETCH_SCHEDULE".equals(action)) {
                    resp.put("answer", baseAnswer + " \n\nShortcut: View Class Schedule.");
                    resp.put("quickReplies", List.of("View Class Schedule"));
                    return resp;
                }

                // Default matching answer from Dataset (No dynamic action needed)
                resp.put("answer", baseAnswer);
                return resp;
            }

            // Fallback Engine if AI dataset has no close fuzzy matches
            String faqAnswer = getGeneralFAQAnswer(text);
            if (faqAnswer != null) {
                resp.put("answer", faqAnswer);
                return resp;
            }

            resp.put("answer", "I'm sorry, I don't fully understand that question. I am securely logging this so I can be trained on it soon! Would you like me to check your core records instead?");
            resp.put("quickReplies", List.of("Check Attendance", "Check Payments", "View Results"));

        } catch (Exception e) {
            e.printStackTrace();
            resp.put("answer", "Something went wrong while retrieving your AI dataset. Please try again later.");
        }
        
        return resp;
    }

    private Map<String, Object> fetchPaymentBasedOnRole(User user, String role) {
        Map<String, Object> res = new HashMap<>();
        if ("STUDENT".equals(role)) {
            Optional<Student> studentOpt = studentRepository.findByUserId(user.getId());
            if (studentOpt.isPresent()) {
                Map<String, Object> balanceInfo = paymentService.getOutstandingBalance(studentOpt.get().getId());
                Double pending = (Double) balanceInfo.get("outstandingAmount");
                if (pending == null || pending == 0) {
                    res.put("answer", "✅ Great news! You have absolutely no pending payments. Your account is fully settled.");
                } else {
                    res.put("answer", "⚠️ You currently have an outstanding balance of LKR " + pending + ".");
                    res.put("quickReplies", List.of("Check Attendance", "View Results"));
                }
            } else {
                res.put("answer", "Student profile not linked. Cannot retrieve payment history.");
            }
        } else if ("ADMIN".equals(role)) {
            Map<String, Object> summary = paymentService.getFinancialSummary(LocalDate.now().minusMonths(1), LocalDate.now());
            Double totalIncome = (Double) summary.get("totalIncome");
            res.put("answer", "Total income across the system is LKR " + (totalIncome != null ? totalIncome : 0) + ". Check your dashboard for detailed analytics.");
        } else {
            res.put("answer", "Payment summary is strictly available to active students and administrators.");
        }
        return res;
    }

    private Map<String, Object> fetchAttendanceBasedOnRole(User user, String role) {
        Map<String, Object> res = new HashMap<>();
        if ("STUDENT".equals(role)) {
            res.put("answer", "Your attendance records are active. Please check the 'Attendance' page on your dashboard to see your exact percentage for this term.");
        } else if ("TEACHER".equals(role)) {
            res.put("answer", "Want to start a new class session? You can generate live QR attendance directly from your dashboard.");
            res.put("quickReplies", List.of("Check Payments"));
        } else {
            res.put("answer", "Attendance tracking applies specifically to students in active sessions.");
        }
        return res;
    }

    private Map<String, Object> fetchExamsBasedOnRole(User user, String role) {
        Map<String, Object> res = new HashMap<>();
        if ("STUDENT".equals(role)) {
            res.put("answer", "I see you have recently taken exams! Head over to the 'Results' section to view your specific subject grades and Analytics.");
        } else if ("TEACHER".equals(role)) {
            res.put("answer", "You can bulk upload and manage marks for your classes from the 'Exams' page.");
        } else {
            res.put("answer", "Exams module corresponds uniquely per role. Return to your dashboard view.");
        }
        return res;
    }

    private boolean matchesIntent(String query, List<String> keywords) {
        String[] words = query.split("\\s+");
        for (String word : words) {
            String cleanWord = word.replaceAll("[^a-zA-Z0-9]", ""); // Remove punctuation like "Hi!" -> "Hi"
            if (keywords.stream().anyMatch(cleanWord::equals)) {
                return true;
            }
        }
        return false;
    }

    private String getGeneralFAQAnswer(String text) {
        if (text.contains("how to pay") || text.contains("how do i pay") || text.contains("make payment")) {
            return "You can pay your tuition fees entirely online via the 'Payments' page using a secure card, or offline at the main office. Online payments are processed instantly.";
        } else if (text.contains("mark attendance") || text.contains("take attendance") || text.contains("qr")) {
            return "Teachers can generate a live QR code from their Dashboard. Students simply scan that code within 2 minutes to instantly mark themselves present!";
        } else if (text.contains("check results") || text.contains("see results") || text.contains("my marks")) {
            return "Students and parents can view detailed exam analytics, including subject-specific grades, from the 'Results' section in the sidebar.";
        } else if (text.contains("what is edumanage") || text.contains("who built this") || text.contains("about site")) {
            return "EduManage Pro is a comprehensive Full-Stack Education Management platform designed to seamlessly integrate student tracking, smart QR attendance, billing, and real-time scheduling into one unified system.";
        } else if (text.contains("contact") || text.contains("admin") || text.contains("help")) {
            return "If you are facing technical issues, please navigate to the 'Contact' page or speak directly with an Administrator internally to resolve your profile issues.";
        } else if (text.contains("password") || text.contains("login") || text.contains("forgot")) {
            return "If you cannot log in or have forgotten your password, an Administrator can securely reset your credentials from the main Accounts Management dashboard.";
        } else if (text.contains("can i ") || text.contains("how to ") || text.contains("where is ")) {
            return "Everything you need is organized neatly in your left-hand Dashboard sidebar! If you can't find a specific feature, make sure your user role has the required permissions to access it.";
        } else if (text.contains("who are you") || text.contains("what are you") || text.contains("bot")) {
            return "I am the EduManage AI! I'm a smart virtual assistant built directly into this platform to answer your questions and fetch your real-time records.";
        }
        return null;
    }
}
