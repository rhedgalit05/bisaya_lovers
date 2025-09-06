<script setup>
import { ref, watch, onMounted } from "vue"
import { useRouter } from "vue-router"
import { auth } from "@/config/firebaseConfig"
import { signOut } from "firebase/auth"
import { setLanguage } from "@/config/i18n"  // ✅ import language switcher
import { useI18n } from "vue-i18n"

const { t } = useI18n() // ✅ use $t

const router = useRouter()
const isProfileDropdownToggle = ref(false)

const toggleDropdownMenu = () => {
  isProfileDropdownToggle.value = !isProfileDropdownToggle.value
}

const handleLogout = async () => {
  try {
    await signOut(auth)
    router.push("/login")
  } catch (error) {
    console.log(error)
  }
}

const settingsForm = ref({
  fullName: "",
  email: "",
  password: "",
  notifications: true,
  language: "en",
  fontSize: "medium",
  theme: "light",
  privacy: "public",
  twoFactorAuth: false,
  timezone: "UTC",
})

const saveSettings = () => {
  console.log("Settings saved:", settingsForm.value)
  alert(t("saveChanges") + " ✅") // translated alert
}

const deleteAccount = () => {
  if (confirm("⚠️ " + t("accountSettings") + ": delete?")) {
    console.log("Account deleted")
    alert("🗑️ " + t("accountSettings") + " deleted")
    // TODO: Hook Firebase or backend delete logic here
  }
}

const FONT_SIZE_MAP = { small: 14, medium: 16, large: 18 }

const applyGlobalFontSize = (sizeKey) => {
  const px = FONT_SIZE_MAP[sizeKey] ?? FONT_SIZE_MAP.medium
  document.documentElement.style.fontSize = `${px}px`
}

const applyTheme = (theme) => {
  if (theme === "dark") {
    document.documentElement.classList.add("dark")
    document.documentElement.classList.remove("light")
  } else if (theme === "light") {
    document.documentElement.classList.add("light")
    document.documentElement.classList.remove("dark")
  } else {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    document.documentElement.classList.toggle("dark", prefersDark)
    document.documentElement.classList.toggle("light", !prefersDark)
  }
}

onMounted(() => {
  const savedFont = localStorage.getItem("app:fontSize")
  if (savedFont && FONT_SIZE_MAP[savedFont]) {
    settingsForm.value.fontSize = savedFont
  }
  applyGlobalFontSize(settingsForm.value.fontSize)

  const savedTheme = localStorage.getItem("app:theme")
  if (savedTheme) {
    settingsForm.value.theme = savedTheme
  }
  applyTheme(settingsForm.value.theme)
})

// ✅ watch language & update i18n
watch(
  () => settingsForm.value.language,
  (newLang) => {
    setLanguage(newLang)
  }
)

watch(
  () => settingsForm.value.fontSize,
  (newVal) => {
    applyGlobalFontSize(newVal)
    localStorage.setItem("app:fontSize", newVal)
  }
)

watch(
  () => settingsForm.value.theme,
  (newVal) => {
    applyTheme(newVal)
    localStorage.setItem("app:theme", newVal)
  }
)
</script>

<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
    <!-- Header -->
    <header class="bg-white dark:bg-gray-800 border-b border-gray-50 shadow-sm fixed top-0 inset-x-0 z-50">
      <div class="max-w-7xl mx-auto h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8">
        <div class="flex items-center space-x-4">
          <a href="/feed" class="text-2xl font-bold text-indigo-600">EduConnect</a>
        </div>
        <div class="flex items-center space-x-4">
          <div class="relative">
            <button @click="toggleDropdownMenu" id="profile-button" class="flex items-center focus:outline-none">
              <img
                src="https://images.unsplash.com/photo-1499714608240-22fc6ad53fb2?auto=format&fit=facearea&facepad=3&w=64&h=64&q=80"
                alt="User avatar"
                class="w-8 h-8 rounded-full"
              />
            </button>
            <div
              id="profile-dropdown"
              class="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 border border-gray-200 rounded-md shadow-lg py-2 z-10"
              :class="{ hidden: !isProfileDropdownToggle }"
            >
              <a href="/profile" class="block px-4 py-2 text-gray-600 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">{{ t("profile") }}</a>
              <a href="/settings" class="block px-4 py-2 text-gray-600 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">{{ t("settings") }}</a>
              <a @click="handleLogout" class="block px-4 py-2 text-gray-600 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer">{{ t("logout") }}</a>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Main content -->
    <main class="pt-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 class="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">
        {{ t("accountSettings") }}
      </h1>

      <div class="bg-white dark:bg-gray-800 shadow rounded-lg p-6 space-y-6">
        <!-- Full Name -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-200">{{ t("fullName") }}</label>
          <input
            v-model="settingsForm.fullName"
            type="text"
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            :placeholder="t('fullName')"
          />
        </div>

        <!-- Email -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-200">{{ t("email") }}</label>
          <input
            v-model="settingsForm.email"
            type="email"
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            :placeholder="t('email')"
          />
        </div>

        <!-- Password -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-200">{{ t("password") }}</label>
          <input
            v-model="settingsForm.password"
            type="password"
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="********"
          />
        </div>

        <!-- Notifications -->
        <div class="flex items-center">
          <input v-model="settingsForm.notifications" id="notifications" type="checkbox" class="h-4 w-4 text-indigo-600 border-gray-300 rounded" />
          <label for="notifications" class="ml-2 text-gray-700 dark:text-gray-200">{{ t("notifications") }}</label>
        </div>

        <!-- Language Selection -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-200">{{ t("language") }}</label>
          <select
            v-model="settingsForm.language"
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="fr">Français</option>
            <option value="de">Deutsch</option>
            <option value="jp">日本語</option>
          </select>
        </div>

        <!-- Font Size -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-200">{{ t("fontSize") }}</label>
          <select
            v-model="settingsForm.fontSize"
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </div>

        <!-- Theme -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-200">{{ t("theme") }}</label>
          <select
            v-model="settingsForm.theme"
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System Default</option>
          </select>
        </div>

        <!-- Privacy -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-200">{{ t("privacy") }}</label>
          <select
            v-model="settingsForm.privacy"
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="public">Public</option>
            <option value="friends">Friends Only</option>
            <option value="private">Private</option>
          </select>
        </div>

        <!-- Two Factor Authentication -->
        <div class="flex items-center">
          <input v-model="settingsForm.twoFactorAuth" id="twoFactorAuth" type="checkbox" class="h-4 w-4 text-indigo-600 border-gray-300 rounded" />
          <label for="twoFactorAuth" class="ml-2 text-gray-700 dark:text-gray-200">{{ t("twoFactorAuth") }}</label>
        </div>

        <!-- Time Zone -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-200">{{ t("timezone") }}</label>
          <select
            v-model="settingsForm.timezone"
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="UTC">UTC</option>
            <option value="EST">EST (New York)</option>
            <option value="PST">PST (Los Angeles)</option>
            <option value="CET">CET (Berlin)</option>
            <option value="IST">IST (India)</option>
          </select>
        </div>

        <!-- Save -->
        <div class="flex justify-end items-center">
          <button @click="saveSettings" class="bg-indigo-600 text-white px-4 py-2 rounded-md shadow hover:bg-indigo-700">
            {{ t("saveChanges") }}
          </button>
        </div>
      </div>
    </main>
  </div>
</template>
