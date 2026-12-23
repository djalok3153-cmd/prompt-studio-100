# Prompt Studio 100 — সম্পূর্ণ ফ্রি Prompt Maker

## কী আছে
- আপনার দেওয়া ১০০টি এন্ট্রি থেকে ৯৯টি আলাদা style command (wideangle ডুপ্লিকেটটি একবার রাখা হয়েছে)
- স্টাইল সার্চ ও ক্যাটাগরি ফিল্টার
- বাংলা, ইংরেজি ও Negative Prompt
- কপি, শেয়ার, Favorites ও History
- Dark/Light theme
- PWA install এবং offline cache
- কোনো API key, paid service বা database দরকার নেই

## চালানোর নিয়ম
1. ZIP ফাইল Extract করুন।
2. `index.html` ফাইলটি ব্রাউজারে খুলে লোকালি ব্যবহার করতে পারবেন। সব ফিচার কাজ করবে, তবে PWA install/offline cache-এর জন্য HTTPS hosting দরকার।
3. বিনামূল্যে প্রকাশ করতে GitHub-এ একটি Public repository তৈরি করুন।
4. এই ফোল্ডারের সব ফাইল repository-তে upload করুন।
5. Repository → Settings → Pages → Deploy from a branch → `main` এবং `/ (root)` নির্বাচন করে Save করুন।
6. প্রকাশিত HTTPS লিংক Android Chrome-এ খুলুন। Browser menu থেকে Install app / Add to Home screen বেছে নিন।

## গুরুত্বপূর্ণ
এটি prompt লেখে; নিজে AI ছবি তৈরি করে না। ছবি তৈরি করতে আলাদা image-generation service লাগবে, যার free tier ও সীমা সময়ের সঙ্গে বদলাতে পারে। Google Fonts না এলে অ্যাপ system font দিয়ে চলবে। Favorites/History এই ডিভাইসের browser storage-এ থাকে; browser data মুছলে সেগুলো হারাতে পারে।
