package com.example.EduManage.Pro.service;

import com.example.EduManage.Pro.dto.QAEntry;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class ChatbotTrainingData {

    private List<QAEntry> dataset = new ArrayList<>();

    @PostConstruct
    public void init() {
        String json = "[" +
        "{\"id\": 1, \"role\": \"STUDENT\", \"intent\": \"attendance\", \"question\": \"How can I check my attendance?\", \"answer\": \"You can check your attendance from the dashboard or ask me 'Show my attendance'.\"}," +
        "{\"id\": 2, \"role\": \"STUDENT\", \"intent\": \"attendance\", \"question\": \"What is my attendance percentage?\", \"answer\": \"Your attendance percentage will be calculated and shown from the attendance module.\", \"action\": \"FETCH_ATTENDANCE\"}," +
        "{\"id\": 3, \"role\": \"STUDENT\", \"intent\": \"attendance\", \"question\": \"Did I attend today's class?\", \"answer\": \"I will check today's attendance record and confirm.\", \"action\": \"FETCH_ATTENDANCE\"}," +
        "{\"id\": 4, \"role\": \"STUDENT\", \"intent\": \"attendance\", \"question\": \"How many classes did I miss?\", \"answer\": \"I will calculate your absent records and show the total.\", \"action\": \"FETCH_ATTENDANCE\"}," +
        "{\"id\": 5, \"role\": \"STUDENT\", \"intent\": \"exam\", \"question\": \"What is my exam result?\", \"answer\": \"You can view your results in the exam section or ask me directly.\", \"action\": \"FETCH_EXAM\"}," +
        "{\"id\": 6, \"role\": \"STUDENT\", \"intent\": \"exam\", \"question\": \"Show my latest results\", \"answer\": \"I will fetch your latest exam results.\", \"action\": \"FETCH_EXAM\"}," +
        "{\"id\": 7, \"role\": \"STUDENT\", \"intent\": \"schedule\", \"question\": \"What is my class schedule?\", \"answer\": \"Your timetable is available in the schedule section.\", \"action\": \"FETCH_SCHEDULE\"}," +
        "{\"id\": 8, \"role\": \"STUDENT\", \"intent\": \"schedule\", \"question\": \"When is my next class?\", \"answer\": \"I will check your timetable and show the next class.\", \"action\": \"FETCH_SCHEDULE\"}," +
        "{\"id\": 9, \"role\": \"STUDENT\", \"intent\": \"general\", \"question\": \"What subjects am I enrolled in?\", \"answer\": \"I will list your registered subjects.\"}," +
        "{\"id\": 10, \"role\": \"STUDENT\", \"intent\": \"exam\", \"question\": \"Can I see my performance report?\", \"answer\": \"Yes, I will show your performance analytics.\", \"action\": \"FETCH_EXAM\"}," +
        "{\"id\": 11, \"role\": \"STUDENT\", \"intent\": \"payment\", \"question\": \"Did I pay my fees?\", \"answer\": \"I will check your payment status.\", \"action\": \"FETCH_PAYMENT\"}," +
        "{\"id\": 12, \"role\": \"STUDENT\", \"intent\": \"payment\", \"question\": \"Do I have pending payments?\", \"answer\": \"I will show any outstanding balances.\", \"action\": \"FETCH_PAYMENT\"}," +
        "{\"id\": 13, \"role\": \"STUDENT\", \"intent\": \"payment\", \"question\": \"Show my payment history\", \"answer\": \"I will display your payment records.\", \"action\": \"FETCH_PAYMENT\"}," +
        "{\"id\": 14, \"role\": \"STUDENT\", \"intent\": \"payment\", \"question\": \"Can I download my receipt?\", \"answer\": \"Yes, receipts are available in the payment section.\"}," +
        "{\"id\": 15, \"role\": \"STUDENT\", \"intent\": \"attendance\", \"question\": \"How do I mark attendance?\", \"answer\": \"You can mark attendance using QR or login system.\"}," +
        "{\"id\": 16, \"role\": \"STUDENT\", \"intent\": \"attendance\", \"question\": \"What happens if I miss classes?\", \"answer\": \"Your attendance percentage will decrease.\"}," +
        "{\"id\": 17, \"role\": \"STUDENT\", \"intent\": \"general\", \"question\": \"Can I update my profile?\", \"answer\": \"Yes, go to your profile settings.\"}," +
        "{\"id\": 18, \"role\": \"STUDENT\", \"intent\": \"general\", \"question\": \"How do I contact my teacher?\", \"answer\": \"Use the communication feature in the system.\"}," +
        "{\"id\": 19, \"role\": \"STUDENT\", \"intent\": \"general\", \"question\": \"Can I see announcements?\", \"answer\": \"Yes, check the announcements section.\"}," +
        "{\"id\": 20, \"role\": \"STUDENT\", \"intent\": \"general\", \"question\": \"How do I reset my password?\", \"answer\": \"Use the forgot password option.\"}," +
        "{\"id\": 21, \"role\": \"STUDENT\", \"intent\": \"general\", \"question\": \"Is my data secure?\", \"answer\": \"Yes, the system uses secure authentication.\"}," +
        "{\"id\": 22, \"role\": \"STUDENT\", \"intent\": \"general\", \"question\": \"Can I access the system on mobile?\", \"answer\": \"Yes, it is mobile responsive.\"}," +
        "{\"id\": 23, \"role\": \"STUDENT\", \"intent\": \"general\", \"question\": \"What is EduManagePro?\", \"answer\": \"It is an education management system.\"}," +
        "{\"id\": 24, \"role\": \"STUDENT\", \"intent\": \"general\", \"question\": \"Who built this system?\", \"answer\": \"It was developed as an academic project.\"}," +
        "{\"id\": 25, \"role\": \"STUDENT\", \"intent\": \"general\", \"question\": \"How do I login?\", \"answer\": \"Use your registered email and password.\"}," +
        
        "{\"id\": 26, \"role\": \"TEACHER\", \"intent\": \"attendance\", \"question\": \"How do I mark attendance?\", \"answer\": \"Use the attendance module or QR system.\"}," +
        "{\"id\": 27, \"role\": \"TEACHER\", \"intent\": \"attendance\", \"question\": \"Can I view student attendance?\", \"answer\": \"Yes, check attendance reports.\"}," +
        "{\"id\": 28, \"role\": \"TEACHER\", \"intent\": \"exam\", \"question\": \"How do I upload marks?\", \"answer\": \"Use the exam module.\"}," +
        "{\"id\": 29, \"role\": \"TEACHER\", \"intent\": \"exam\", \"question\": \"Can I edit marks?\", \"answer\": \"Yes, before final submission.\"}," +
        "{\"id\": 30, \"role\": \"TEACHER\", \"intent\": \"schedule\", \"question\": \"How do I view my timetable?\", \"answer\": \"Check the schedule section.\"}," +
        "{\"id\": 31, \"role\": \"TEACHER\", \"intent\": \"schedule\", \"question\": \"Can I reschedule classes?\", \"answer\": \"Yes, if you have permission.\"}," +
        "{\"id\": 32, \"role\": \"TEACHER\", \"intent\": \"general\", \"question\": \"How do I see student list?\", \"answer\": \"Use the student management module.\"}," +
        "{\"id\": 33, \"role\": \"TEACHER\", \"intent\": \"general\", \"question\": \"Can I send announcements?\", \"answer\": \"Yes, via the communication module.\"}," +
        "{\"id\": 34, \"role\": \"TEACHER\", \"intent\": \"attendance\", \"question\": \"How do I track attendance trends?\", \"answer\": \"Use analytics dashboard.\"}," +
        "{\"id\": 35, \"role\": \"TEACHER\", \"intent\": \"exam\", \"question\": \"Can I see performance reports?\", \"answer\": \"Yes, in the exam analytics section.\"}," +
        "{\"id\": 36, \"role\": \"TEACHER\", \"intent\": \"general\", \"question\": \"How is my workload calculated?\", \"answer\": \"Based on assigned classes.\"}," +
        "{\"id\": 37, \"role\": \"TEACHER\", \"intent\": \"attendance\", \"question\": \"Can I see absent students?\", \"answer\": \"Yes, attendance report shows absentees.\"}," +
        "{\"id\": 38, \"role\": \"TEACHER\", \"intent\": \"general\", \"question\": \"Can I download reports?\", \"answer\": \"Yes, reports can be exported.\"}," +
        "{\"id\": 39, \"role\": \"TEACHER\", \"intent\": \"schedule\", \"question\": \"How do I update schedule?\", \"answer\": \"Use timetable management.\"}," +
        "{\"id\": 40, \"role\": \"TEACHER\", \"intent\": \"general\", \"question\": \"Can I contact parents?\", \"answer\": \"Yes, through notifications.\"}," +
        "{\"id\": 41, \"role\": \"TEACHER\", \"intent\": \"payment\", \"question\": \"Can I view payment info?\", \"answer\": \"Limited access based on role.\"}," +
        "{\"id\": 42, \"role\": \"TEACHER\", \"intent\": \"general\", \"question\": \"How do I login?\", \"answer\": \"Use your credentials.\"}," +
        "{\"id\": 43, \"role\": \"TEACHER\", \"intent\": \"general\", \"question\": \"Can I change my password?\", \"answer\": \"Yes, in settings.\"}," +
        "{\"id\": 44, \"role\": \"TEACHER\", \"intent\": \"general\", \"question\": \"What if system fails?\", \"answer\": \"Contact admin.\"}," +
        "{\"id\": 45, \"role\": \"TEACHER\", \"intent\": \"attendance\", \"question\": \"Is attendance automatic?\", \"answer\": \"Yes, via QR or system.\"}," +
        "{\"id\": 46, \"role\": \"TEACHER\", \"intent\": \"attendance\", \"question\": \"Can I mark late students?\", \"answer\": \"Yes, if enabled.\"}," +
        "{\"id\": 47, \"role\": \"TEACHER\", \"intent\": \"exam\", \"question\": \"Can I track student progress?\", \"answer\": \"Yes, analytics dashboard.\"}," +
        "{\"id\": 48, \"role\": \"TEACHER\", \"intent\": \"exam\", \"question\": \"How do I assign grades?\", \"answer\": \"Use exam module.\"}," +
        "{\"id\": 49, \"role\": \"TEACHER\", \"intent\": \"general\", \"question\": \"Can I view class history?\", \"answer\": \"Yes, records are stored.\"}," +
        "{\"id\": 50, \"role\": \"TEACHER\", \"intent\": \"general\", \"question\": \"Can I manage multiple classes?\", \"answer\": \"Yes.\"}," +
        
        "{\"id\": 51, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"How many students are registered?\", \"answer\": \"I will show total student count.\"}," +
        "{\"id\": 52, \"role\": \"ADMIN\", \"intent\": \"payment\", \"question\": \"What is monthly income?\", \"answer\": \"I will calculate financial reports.\"}," +
        "{\"id\": 53, \"role\": \"ADMIN\", \"intent\": \"payment\", \"question\": \"Who has not paid fees?\", \"answer\": \"I will list defaulters.\"}," +
        "{\"id\": 54, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I add new student?\", \"answer\": \"Yes, use student module.\"}," +
        "{\"id\": 55, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I delete records?\", \"answer\": \"Yes, with permission.\"}," +
        "{\"id\": 56, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"How do I generate reports?\", \"answer\": \"Use reporting dashboard.\"}," +
        "{\"id\": 57, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I manage teachers?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 58, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I assign roles?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 59, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Is data backed up?\", \"answer\": \"Yes, cloud backup enabled.\"}," +
        "{\"id\": 60, \"role\": \"ADMIN\", \"intent\": \"payment\", \"question\": \"Can I manage payments?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 61, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I track growth?\", \"answer\": \"Yes, analytics available.\"}," +
        "{\"id\": 62, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I export data?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 63, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I control access?\", \"answer\": \"Yes, role-based system.\"}," +
        "{\"id\": 64, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I send notifications?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 65, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I manage branches?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 66, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I reset passwords?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 67, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I see logs?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 68, \"role\": \"ADMIN\", \"intent\": \"schedule\", \"question\": \"Can I manage schedules?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 69, \"role\": \"ADMIN\", \"intent\": \"exam\", \"question\": \"Can I manage exams?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 70, \"role\": \"ADMIN\", \"intent\": \"attendance\", \"question\": \"Can I monitor attendance?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 71, \"role\": \"ADMIN\", \"intent\": \"payment\", \"question\": \"Can I see financial reports?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 72, \"role\": \"ADMIN\", \"intent\": \"payment\", \"question\": \"Can I approve payments?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 73, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I block users?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 74, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I view system status?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 75, \"role\": \"ADMIN\", \"intent\": \"general\", \"question\": \"Can I customize system?\", \"answer\": \"Yes.\"}," +
        
        "{\"id\": 76, \"role\": \"PARENT\", \"intent\": \"exam\", \"question\": \"How is my child performing?\", \"answer\": \"I will show performance report.\", \"action\": \"FETCH_EXAM\"}," +
        "{\"id\": 77, \"role\": \"PARENT\", \"intent\": \"attendance\", \"question\": \"Did my child attend today?\", \"answer\": \"I will check attendance.\", \"action\": \"FETCH_ATTENDANCE\"}," +
        "{\"id\": 78, \"role\": \"PARENT\", \"intent\": \"attendance\", \"question\": \"What is attendance percentage?\", \"answer\": \"I will calculate it.\", \"action\": \"FETCH_ATTENDANCE\"}," +
        "{\"id\": 79, \"role\": \"PARENT\", \"intent\": \"payment\", \"question\": \"Did I pay fees?\", \"answer\": \"I will check payment.\", \"action\": \"FETCH_PAYMENT\"}," +
        "{\"id\": 80, \"role\": \"PARENT\", \"intent\": \"payment\", \"question\": \"Any pending payments?\", \"answer\": \"I will show dues.\", \"action\": \"FETCH_PAYMENT\"}," +
        "{\"id\": 81, \"role\": \"PARENT\", \"intent\": \"schedule\", \"question\": \"What is class schedule?\", \"answer\": \"I will show timetable.\", \"action\": \"FETCH_SCHEDULE\"}," +
        "{\"id\": 82, \"role\": \"PARENT\", \"intent\": \"general\", \"question\": \"Any announcements?\", \"answer\": \"I will show updates.\"}," +
        "{\"id\": 83, \"role\": \"PARENT\", \"intent\": \"general\", \"question\": \"Can I contact teacher?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 84, \"role\": \"PARENT\", \"intent\": \"exam\", \"question\": \"Can I see results?\", \"answer\": \"Yes.\", \"action\": \"FETCH_EXAM\"}," +
        "{\"id\": 85, \"role\": \"PARENT\", \"intent\": \"general\", \"question\": \"Can I get alerts?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 86, \"role\": \"PARENT\", \"intent\": \"general\", \"question\": \"Is system secure?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 87, \"role\": \"PARENT\", \"intent\": \"general\", \"question\": \"Can I use mobile?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 88, \"role\": \"PARENT\", \"intent\": \"exam\", \"question\": \"Can I track progress?\", \"answer\": \"Yes.\", \"action\": \"FETCH_EXAM\"}," +
        "{\"id\": 89, \"role\": \"PARENT\", \"intent\": \"general\", \"question\": \"Can I download reports?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 90, \"role\": \"PARENT\", \"intent\": \"general\", \"question\": \"How do I login?\", \"answer\": \"Use credentials.\"}," +
        "{\"id\": 91, \"role\": \"PARENT\", \"intent\": \"general\", \"question\": \"Can I update details?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 92, \"role\": \"PARENT\", \"intent\": \"attendance\", \"question\": \"What if child is absent?\", \"answer\": \"You will be notified.\"}," +
        "{\"id\": 93, \"role\": \"PARENT\", \"intent\": \"payment\", \"question\": \"Can I see payment history?\", \"answer\": \"Yes.\", \"action\": \"FETCH_PAYMENT\"}," +
        "{\"id\": 94, \"role\": \"PARENT\", \"intent\": \"general\", \"question\": \"Can I receive SMS alerts?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 95, \"role\": \"PARENT\", \"intent\": \"general\", \"question\": \"Can I reset password?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 96, \"role\": \"PARENT\", \"intent\": \"general\", \"question\": \"Can I view subjects?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 97, \"role\": \"PARENT\", \"intent\": \"general\", \"question\": \"Can I contact admin?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 98, \"role\": \"PARENT\", \"intent\": \"payment\", \"question\": \"Can I track fees monthly?\", \"answer\": \"Yes.\", \"action\": \"FETCH_PAYMENT\"}," +
        "{\"id\": 99, \"role\": \"PARENT\", \"intent\": \"schedule\", \"question\": \"Can I see exam dates?\", \"answer\": \"Yes.\"}," +
        "{\"id\": 100, \"role\": \"PARENT\", \"intent\": \"general\", \"question\": \"Can I monitor everything?\", \"answer\": \"Yes.\"}" +
        "]";

        try {
            ObjectMapper mapper = new ObjectMapper();
            dataset = mapper.readValue(json, new TypeReference<List<QAEntry>>() {});
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public List<QAEntry> getDataset() {
        return dataset;
    }
}
