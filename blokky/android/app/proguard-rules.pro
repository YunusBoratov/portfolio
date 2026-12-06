# Release build'da R8 kodni siqadi. Room (WorkManager ichida) ma'lumotlar bazasi
# klassini nomidan topadi, shuning uchun R8 uni o'chirib yubormasligi kerak.
# Busiz ilova ochilishi bilan "Failed to create an instance of WorkDatabase" xatosi bilan yopiladi.
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class androidx.work.impl.WorkDatabase_Impl { *; }
