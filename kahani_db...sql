-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 14, 2026 at 09:11 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `kahani_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `app_users`
--

CREATE TABLE `app_users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT 'kid_avatar_1.png',
  `class_level` varchar(50) DEFAULT 'nursery',
  `parent_name` varchar(100) DEFAULT NULL,
  `parent_phone` varchar(20) DEFAULT NULL,
  `age` int(11) DEFAULT 4,
  `stars_earned` int(11) DEFAULT 0,
  `status` enum('active','inactive','banned') DEFAULT 'active',
  `device_token` varchar(255) DEFAULT NULL,
  `last_login` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `app_users`
--

INSERT INTO `app_users` (`id`, `name`, `email`, `phone`, `password`, `avatar`, `class_level`, `parent_name`, `parent_phone`, `age`, `stars_earned`, `status`, `device_token`, `last_login`, `created_at`, `updated_at`) VALUES
(1, 'Aarav Sharma', 'aarav@example.com', '9876543210', NULL, 'kid_avatar_1.png', 'nursery', 'Rahul Sharma', '9876543210', 4, 15, 'active', NULL, NULL, '2026-09-25 06:48:54', '2026-09-25 06:48:54'),
(2, 'Ananya Gupta', 'ananya@example.com', '9876543211', NULL, 'kid_avatar_1.png', 'lkg', 'Pooja Gupta', '9876543211', 5, 28, 'active', NULL, NULL, '2026-09-25 06:48:54', '2026-09-25 06:48:54'),
(3, 'Vivaan Patel', 'vivaan@example.com', '9876543212', NULL, 'kid_avatar_1.png', 'class1', 'Karan Patel', '9876543212', 6, 42, 'active', NULL, NULL, '2026-09-25 06:48:54', '2026-09-25 06:48:54');

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `icon` varchar(100) DEFAULT NULL,
  `type` enum('story','video','all') DEFAULT 'all',
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `icon`, `type`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Animals', 'animals', NULL, NULL, 'story', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(2, 'Adventure', 'adventure', NULL, NULL, 'story', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(3, 'Moral', 'moral', NULL, NULL, 'story', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(4, 'Science', 'science', NULL, NULL, 'story', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(5, 'Educational', 'educational', NULL, NULL, 'all', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(6, 'Bedtime', 'bedtime', NULL, NULL, 'story', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(7, 'Fairy Tales', 'fairy-tales', NULL, NULL, 'story', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(8, 'Panchatantra', 'panchatantra', NULL, NULL, 'story', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(15, 'Moral Story', 'moral-story', 'Stories that teach honesty, kindness and good values.', 'FaBookOpen', 'story', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(16, 'Fantasy', 'fantasy', 'Magical stories with fairies, magic and imaginary worlds.', 'FaMagic', 'story', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(17, 'Friendship', 'friendship', 'Heartwarming stories about friendship, love and teamwork.', 'FaHeart', 'story', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(18, 'Bedtime Story', 'bedtime-story', 'Peaceful bedtime stories for children before sleeping.', 'FaMoon', 'story', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(19, 'Animal Tales', 'animal-tales', 'Funny and educational stories featuring animals.', 'FaPaw', 'story', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(20, 'Storytelling', 'storytelling', 'Engaging stories and narrative videos', 'FaBookReader', 'video', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(22, 'Documentary', 'documentary', 'Real-world wildlife and nature documentaries', 'FaFilm', 'video', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(23, 'Entertainment', 'entertainment', 'Fun cartoons and kid-friendly entertainment', 'FaGamepad', 'video', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02'),
(24, 'Animation', 'animation', 'Colorful animated shorts and series', 'FaMagic', 'video', 'active', '2026-09-24 08:46:02', '2026-09-24 08:46:02');

-- --------------------------------------------------------

--
-- Table structure for table `chapters`
--

CREATE TABLE `chapters` (
  `id` int(11) NOT NULL,
  `class_id` int(11) DEFAULT NULL,
  `subject_id` int(11) NOT NULL,
  `chapter_number` int(11) DEFAULT 1,
  `chapter_title` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `child_profiles`
--

CREATE TABLE `child_profiles` (
  `id` int(11) NOT NULL,
  `parent_user_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `avatar` varchar(255) DEFAULT '?',
  `class_level` varchar(50) DEFAULT 'nursery',
  `age` int(11) DEFAULT 4,
  `stars_earned` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `classes`
--

CREATE TABLE `classes` (
  `id` int(11) NOT NULL,
  `class_key` varchar(50) NOT NULL,
  `class_name` varchar(100) NOT NULL,
  `level_id` varchar(50) NOT NULL,
  `image_key` varchar(100) DEFAULT NULL,
  `gradient_start` varchar(30) DEFAULT NULL,
  `gradient_end` varchar(30) DEFAULT NULL,
  `display_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `classes`
--

INSERT INTO `classes` (`id`, `class_key`, `class_name`, `level_id`, `image_key`, `gradient_start`, `gradient_end`, `display_order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'nursery', 'Nursery', 'nursery', 'nursery', '#FFE66D', '#FF9F1C', 1, 1, '2026-09-26 08:14:27', '2026-09-26 08:14:27'),
(2, 'lkg', 'LKG', 'lkg', 'lkg', '#4ECDC4', '#44A08D', 2, 1, '2026-09-26 08:14:27', '2026-09-26 08:14:27'),
(3, 'ukg', 'UKG', 'ukg', 'ukg', '#FF6B6B', '#EE5A24', 3, 1, '2026-09-26 08:14:27', '2026-09-26 08:14:27'),
(4, 'class1', 'Class 1', 'class1', 'class1', '#6C48DF', '#8E44AD', 4, 1, '2026-09-26 08:14:27', '2026-09-26 08:14:27'),
(5, 'class2', 'Class 2', 'class2', 'class2', '#3498DB', '#2980B9', 5, 1, '2026-09-26 08:14:27', '2026-09-26 08:14:27'),
(6, 'class3', 'Class 3', 'class3', 'class3', '#F39C12', '#E67E22', 6, 1, '2026-09-26 08:14:27', '2026-09-26 08:14:27'),
(7, 'class4', 'Class 4', 'class4', 'class4', '#2ECC71', '#27AE60', 7, 1, '2026-09-26 08:14:27', '2026-09-26 08:14:27'),
(8, 'class5', 'Class 5', 'class5', 'class5', '#E74C3C', '#C0392B', 8, 1, '2026-09-26 08:14:27', '2026-09-26 08:14:27');

-- --------------------------------------------------------

--
-- Table structure for table `class_subjects`
--

CREATE TABLE `class_subjects` (
  `id` int(11) NOT NULL,
  `class_id` int(11) NOT NULL,
  `subject_key` varchar(50) NOT NULL,
  `subject_name` varchar(100) NOT NULL,
  `icon` varchar(50) DEFAULT NULL,
  `color` varchar(30) DEFAULT NULL,
  `screen_name` varchar(100) DEFAULT NULL,
  `display_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `class_subjects`
--

INSERT INTO `class_subjects` (`id`, `class_id`, `subject_key`, `subject_name`, `icon`, `color`, `screen_name`, `display_order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 1, 'english', 'English', '📚', '#FF6B6B', 'SubjectGuide', 1, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(2, 1, 'maths', 'Maths', '🧮', '#4ECDC4', 'SubjectGuide', 2, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(3, 1, 'evs', 'EVS', '🌱', '#38B97B', 'SubjectGuide', 3, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(4, 1, 'art', 'Art & Craft', '🎨', '#EE72B7', 'SubjectGuide', 4, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(5, 1, 'alphabet', 'Alphabet', '🔤', '#FF6B6B', 'AlphabetLearning', 5, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(6, 1, 'shapes', 'Shapes', '🔷', '#F9CA24', 'Shapes', 6, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(7, 1, 'rhymes', 'Rhymes', '🎵', '#E67E22', 'Rhymes', 7, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(8, 1, 'animals', 'Animals', '🐯', '#2ECC71', 'Animals', 8, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(9, 1, 'birds', 'Birds', '🐦', '#3498DB', 'Birds', 9, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(10, 1, 'vegetables', 'Vegetables', '🥕', '#27AE60', 'Vegetables', 10, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(11, 2, 'english', 'English', '📚', '#FF6B6B', 'SubjectGuide', 1, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(12, 2, 'phonics', 'Phonics', '🔊', '#5B8DEF', 'SubjectGuide', 2, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(13, 2, 'maths', 'Maths', '🧮', '#4ECDC4', 'SubjectGuide', 3, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(14, 2, 'evs', 'EVS', '🌱', '#38B97B', 'SubjectGuide', 4, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(15, 2, 'art', 'Art & Craft', '🎨', '#EE72B7', 'SubjectGuide', 5, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(16, 3, 'english', 'English', '📚', '#FF6B6B', 'SubjectGuide', 1, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(17, 3, 'phonics', 'Phonics', '🔊', '#5B8DEF', 'SubjectGuide', 2, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(18, 3, 'maths', 'Maths', '🧮', '#4ECDC4', 'SubjectGuide', 3, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(19, 3, 'evs', 'EVS', '🌱', '#38B97B', 'SubjectGuide', 4, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(20, 3, 'reading', 'Reading', '📖', '#9B70D6', 'SubjectGuide', 5, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(21, 4, 'english', 'English', '📚', '#FF6B6B', 'SubjectGuide', 1, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(22, 4, 'maths', 'Maths', '🧮', '#4ECDC4', 'SubjectGuide', 2, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(23, 4, 'evs', 'EVS', '🌱', '#38B97B', 'SubjectGuide', 3, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(24, 4, 'hindi', 'Hindi', '🪷', '#F2B84B', 'SubjectGuide', 4, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(25, 4, 'computer', 'Computer', '💻', '#8B6CE8', 'SubjectGuide', 5, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(26, 4, 'art', 'Art & Craft', '🎨', '#EE72B7', 'SubjectGuide', 6, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(27, 5, 'english', 'English', '📚', '#FF6B6B', 'SubjectGuide', 1, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(28, 5, 'maths', 'Maths', '🧮', '#4ECDC4', 'SubjectGuide', 2, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(29, 5, 'science', 'Science', '🔬', '#45B7D1', 'SubjectGuide', 3, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(30, 5, 'social', 'Social Studies', '🌍', '#F39C5A', 'SubjectGuide', 4, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(31, 5, 'hindi', 'Hindi', '🪷', '#F2B84B', 'SubjectGuide', 5, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(32, 5, 'computer', 'Computer', '💻', '#8B6CE8', 'SubjectGuide', 6, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(33, 5, 'art', 'Art & Craft', '🎨', '#EE72B7', 'SubjectGuide', 7, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(34, 6, 'english', 'English', '📚', '#FF6B6B', 'SubjectGuide', 1, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(35, 6, 'maths', 'Maths', '🧮', '#4ECDC4', 'SubjectGuide', 2, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(36, 6, 'science', 'Science', '🔬', '#45B7D1', 'SubjectGuide', 3, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(37, 6, 'social', 'Social Studies', '🌍', '#F39C5A', 'SubjectGuide', 4, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(38, 6, 'hindi', 'Hindi', '🪷', '#F2B84B', 'SubjectGuide', 5, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(39, 6, 'computer', 'Computer', '💻', '#8B6CE8', 'SubjectGuide', 6, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(40, 6, 'art', 'Art & Craft', '🎨', '#EE72B7', 'SubjectGuide', 7, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(41, 7, 'english', 'English', '📚', '#FF6B6B', 'SubjectGuide', 1, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(42, 7, 'maths', 'Maths', '🧮', '#4ECDC4', 'SubjectGuide', 2, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(43, 7, 'science', 'Science', '🔬', '#45B7D1', 'SubjectGuide', 3, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(44, 7, 'social', 'Social Studies', '🌍', '#F39C5A', 'SubjectGuide', 4, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(45, 7, 'hindi', 'Hindi', '🪷', '#F2B84B', 'SubjectGuide', 5, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(46, 7, 'computer', 'Computer', '💻', '#8B6CE8', 'SubjectGuide', 6, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(47, 7, 'art', 'Art & Craft', '🎨', '#EE72B7', 'SubjectGuide', 7, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(48, 8, 'english', 'English', '📚', '#FF6B6B', 'SubjectGuide', 1, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(49, 8, 'maths', 'Maths', '🧮', '#4ECDC4', 'SubjectGuide', 2, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(50, 8, 'science', 'Science', '🔬', '#45B7D1', 'SubjectGuide', 3, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(51, 8, 'social', 'Social Studies', '🌍', '#F39C5A', 'SubjectGuide', 4, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(52, 8, 'hindi', 'Hindi', '🪷', '#F2B84B', 'SubjectGuide', 5, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(53, 8, 'computer', 'Computer', '💻', '#8B6CE8', 'SubjectGuide', 6, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46'),
(54, 8, 'art', 'Art & Craft', '🎨', '#EE72B7', 'SubjectGuide', 7, 1, '2026-09-26 08:14:46', '2026-09-26 08:14:46');

-- --------------------------------------------------------

--
-- Table structure for table `contacts`
--

CREATE TABLE `contacts` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `subject` varchar(255) DEFAULT NULL,
  `message` text NOT NULL,
  `status` enum('new','pending','read','resolved') DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `contacts`
--

INSERT INTO `contacts` (`id`, `name`, `email`, `phone`, `subject`, `message`, `status`, `created_at`) VALUES
(1, 'Ananya Roy', 'ananya.roy@delhischools.edu', '+91 9810123456', 'Storytelling Workshop for Grade 1 & 2', 'Hello KahaniLand Team! We run a primary school in Delhi and would love to organize a virtual interactive storytelling session with your team for our 120 students.', 'new', '2026-09-26 06:43:36'),
(2, 'Kavita Patel', 'kavita.patel@gmail.com', '+91 9820234567', 'Suggestion for Bedtime Audio Volume Normalization', 'My 4-year-old listens to your Bedtime Stories every single night. Could you please check if background music volume could be slightly lowered compared to narrator voice?', 'pending', '2026-09-26 03:43:36'),
(3, 'Rohan Mehta', 'rohan.mehta@creativekids.org', '+91 9830345678', 'Story Submission: The Brave Elephant and Little Mouse', 'I am a children book author and have drafted a moral tale about cooperation between big and small forest animals. Would love to share the illustrated draft for KahaniLand.', 'read', '2026-09-25 18:43:36'),
(4, 'Suresh Nair', 'suresh.nair@keralalearning.com', '+91 9840456789', 'Licensing KahaniLand Stories for Educational App', 'We are developing a state-approved supplementary learning tablet application for rural schools and want to discuss partnership opportunities to include KahaniLand stories.', 'resolved', '2026-09-25 04:43:36'),
(5, 'Deepak Verma', 'deepak.v@gmail.com', '+91 9850567890', 'Video fullscreen button overlay on iPad Safari', 'On iPad Safari iOS 17, when clicking full screen on the animated video player, the top bar sometimes remains visible. Other than that, magnificent collection!', 'pending', '2026-09-24 20:43:36'),
(6, 'Meera Joshi', 'meera.joshi@sunshinepreschool.in', '+91 9860678901', 'Printable Coloring Pages Request', 'Our kindergarten teachers love printing characters from your stories for arts and crafts. Do you have high-resolution PDF coloring sheets available?', 'read', '2026-09-24 06:43:36'),
(7, 'Amitabh Sen', 'amitabh.sen@kolkatabookfest.in', '+91 9870789012', 'Invitation: Kolkata Children Literature Festival 2026', 'We are thrilled to invite KahaniLand founders and creators to give a keynote presentation at the upcoming Children Literature Festival in November 2026.', 'resolved', '2026-09-23 08:43:36'),
(8, 'Pooja Deshmukh', 'pooja.deshmukh@gmail.com', '+91 9880890123', 'Hindi Subtitles and Regional Language Support', 'Thank you for providing such wonderful moral stories! Are you planning to add Hindi audio narration or dual language text for bilingual kids?', 'read', '2026-09-22 08:43:36'),
(9, 'Tanya Bansal', 'tanya.bansal@gmail.com', '+91 9890901234', 'Heartfelt thank you from a grateful parent', 'My daughter learned about kindness from the story of the magical deer. Keep up the tremendous work, our whole family recommends your site!', 'resolved', '2026-09-21 08:43:36'),
(10, 'Gaurav Kulkarni', 'gaurav.k@montessori.edu', '+91 9801012345', 'Bulk access account for preschool classroom teachers', 'Could we set up an institutional account so that 6 of our lead teachers can bookmark stories for morning circle time sessions?', 'pending', '2026-09-20 08:43:36');

-- --------------------------------------------------------

--
-- Table structure for table `game_progress`
--

CREATE TABLE `game_progress` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `game_key` varchar(64) NOT NULL,
  `high_score` int(11) NOT NULL DEFAULT 0,
  `stars_earned` int(11) NOT NULL DEFAULT 0,
  `level_unlocked` int(11) NOT NULL DEFAULT 1,
  `times_played` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `lessons`
--

CREATE TABLE `lessons` (
  `id` int(11) NOT NULL,
  `chapter_id` int(11) NOT NULL,
  `lesson_number` int(11) DEFAULT 1,
  `lesson_title` varchar(150) NOT NULL,
  `lesson_type` varchar(50) DEFAULT 'reading',
  `content` text DEFAULT NULL,
  `explain_text` text DEFAULT NULL,
  `activity_text` text DEFAULT NULL,
  `remember_text` text DEFAULT NULL,
  `media_url` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `lesson_progress`
--

CREATE TABLE `lesson_progress` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `class_key` varchar(50) NOT NULL,
  `subject_key` varchar(50) NOT NULL,
  `lesson_id` int(11) DEFAULT NULL,
  `lesson_title` varchar(255) NOT NULL,
  `status` enum('completed','in_progress') DEFAULT 'completed',
  `score` int(11) DEFAULT 0,
  `completed_at` datetime DEFAULT current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `lesson_progress`
--

INSERT INTO `lesson_progress` (`id`, `user_id`, `class_key`, `subject_key`, `lesson_id`, `lesson_title`, `status`, `score`, `completed_at`, `created_at`, `updated_at`) VALUES
(1, 16, 'nursery', 'english', NULL, 'Picture Words', 'completed', 100, '2026-09-22 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(2, 16, 'nursery', 'maths', NULL, 'Shapes', 'completed', 100, '2026-09-20 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(3, 16, 'nursery', 'evs', NULL, 'Animals & Plants', 'completed', 100, '2026-09-11 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(4, 16, 'nursery', 'art', NULL, 'Finger Art', 'completed', 100, '2026-09-17 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(5, 16, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 100, '2026-09-22 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(6, 16, 'lkg', 'english', NULL, 'Two-Letter Words', 'completed', 100, '2026-09-10 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(7, 16, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 100, '2026-09-24 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(8, 16, 'lkg', 'phonics', NULL, 'Rhyming Words', 'completed', 100, '2026-09-12 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(9, 16, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 100, '2026-09-24 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(10, 16, 'lkg', 'maths', NULL, 'More and Less', 'completed', 100, '2026-09-06 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(11, 16, 'lkg', 'evs', NULL, 'My Family', 'completed', 100, '2026-09-22 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(12, 16, 'lkg', 'evs', NULL, 'Healthy Habits', 'completed', 100, '2026-09-11 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(13, 16, 'lkg', 'art', NULL, 'Colour & Pattern', 'completed', 100, '2026-09-13 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(14, 16, 'ukg', 'english', NULL, 'CVC Words', 'completed', 100, '2026-09-20 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(15, 16, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 100, '2026-09-14 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(16, 16, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 100, '2026-09-18 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(17, 16, 'ukg', 'evs', NULL, 'Living & Non-living', 'completed', 100, '2026-09-19 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(18, 16, 'ukg', 'reading', NULL, 'Read a Short Story', 'completed', 100, '2026-09-09 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(19, 16, 'class1', 'english', NULL, 'Sentence Building', 'completed', 100, '2026-09-24 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(20, 16, 'class1', 'maths', NULL, 'Addition & Subtraction', 'completed', 100, '2026-09-08 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(21, 16, 'class1', 'evs', NULL, 'Food & Shelter', 'completed', 100, '2026-09-07 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(22, 16, 'class1', 'hindi', NULL, 'सरल शब्द', 'completed', 100, '2026-09-16 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(23, 16, 'class2', 'english', NULL, 'Pronouns', 'completed', 100, '2026-09-24 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(24, 16, 'class2', 'english', NULL, 'Picture Composition', 'completed', 100, '2026-09-17 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(25, 16, 'class2', 'maths', NULL, 'Place Value to 1000', 'completed', 100, '2026-09-18 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(26, 16, 'class2', 'maths', NULL, 'Multiplication', 'completed', 100, '2026-09-22 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(27, 16, 'class2', 'science', NULL, 'Plants & Animals', 'completed', 100, '2026-09-21 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(28, 16, 'class2', 'science', NULL, 'Our Body', 'completed', 100, '2026-09-14 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(29, 16, 'class2', 'social', NULL, 'Neighbourhood', 'completed', 100, '2026-09-24 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(30, 16, 'class2', 'hindi', NULL, 'मात्राएँ', 'completed', 100, '2026-09-20 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(31, 16, 'class2', 'computer', NULL, 'Keyboard & Mouse', 'completed', 100, '2026-09-09 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(32, 16, 'class2', 'art', NULL, 'Colour Mixing', 'completed', 100, '2026-09-13 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(33, 16, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 100, '2026-09-22 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(34, 16, 'class3', 'maths', NULL, 'Multiplication & Division', 'completed', 100, '2026-09-07 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(35, 16, 'class3', 'science', NULL, 'Plant Systems', 'completed', 100, '2026-09-06 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(36, 16, 'class3', 'social', NULL, 'Maps & Directions', 'completed', 100, '2026-09-22 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(37, 16, 'class3', 'hindi', NULL, 'संज्ञा और क्रिया', 'completed', 100, '2026-09-15 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(38, 16, 'class3', 'computer', NULL, 'Files & Folders', 'completed', 100, '2026-09-08 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(39, 16, 'class3', 'art', NULL, 'Pattern & Symmetry', 'completed', 100, '2026-09-24 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(40, 16, 'class4', 'english', NULL, 'Creative Writing', 'completed', 100, '2026-09-12 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(41, 16, 'class4', 'maths', NULL, 'Factors & Multiples', 'completed', 100, '2026-09-13 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(42, 16, 'class4', 'science', NULL, 'Force & Simple Machines', 'completed', 100, '2026-09-23 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(43, 16, 'class4', 'social', NULL, 'Government & Rights', 'completed', 100, '2026-09-16 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(44, 16, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 100, '2026-09-19 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(45, 16, 'class5', 'english', NULL, 'Summary & Inference', 'completed', 100, '2026-09-10 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(46, 16, 'class5', 'maths', NULL, 'Fractions & Decimals', 'completed', 100, '2026-09-16 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(47, 16, 'class5', 'maths', NULL, 'Geometry & Measurement', 'completed', 100, '2026-09-17 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(48, 16, 'class5', 'science', NULL, 'Ecosystems', 'completed', 100, '2026-09-07 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(49, 16, 'class5', 'science', NULL, 'Energy Sources & Simple Circuits', 'completed', 100, '2026-09-05 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(50, 16, 'class5', 'social', NULL, 'The Freedom Struggle', 'completed', 100, '2026-09-19 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(51, 16, 'class5', 'social', NULL, 'Constitution & Democracy', 'completed', 100, '2026-09-09 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(52, 16, 'class5', 'hindi', NULL, 'वाक्य रचना', 'completed', 100, '2026-09-13 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(53, 16, 'class5', 'computer', NULL, 'Scratch Coding Basics', 'completed', 100, '2026-09-23 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(54, 16, 'class5', 'art', NULL, 'Still Life Drawing', 'completed', 100, '2026-09-24 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(55, 17, 'nursery', 'english', NULL, 'A to Z', 'completed', 100, '2026-09-15 07:16:49', '2026-09-25 07:16:49', '2026-09-25 07:16:49'),
(56, 17, 'nursery', 'english', NULL, 'Picture Words', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(57, 17, 'nursery', 'maths', NULL, 'Numbers 1–10', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(58, 17, 'nursery', 'maths', NULL, 'Shapes', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(59, 17, 'nursery', 'evs', NULL, 'My Body', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(60, 17, 'nursery', 'evs', NULL, 'Animals & Plants', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(61, 17, 'nursery', 'art', NULL, 'Colours', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(62, 17, 'nursery', 'art', NULL, 'Finger Art', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(63, 17, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(64, 17, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(65, 17, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(66, 17, 'lkg', 'evs', NULL, 'My Family', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(67, 17, 'lkg', 'art', NULL, 'Colour & Pattern', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(68, 17, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(69, 17, 'ukg', 'phonics', NULL, 'Word Families', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(70, 17, 'ukg', 'maths', NULL, 'Add & Take Away', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(71, 17, 'ukg', 'evs', NULL, 'Our Helpers', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(72, 17, 'class1', 'english', NULL, 'Naming Words', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(73, 17, 'class1', 'english', NULL, 'Sentence Building', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(74, 17, 'class1', 'maths', NULL, 'Place Value to 100', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(75, 17, 'class1', 'maths', NULL, 'Addition & Subtraction', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(76, 17, 'class1', 'evs', NULL, 'Plants Around Us', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(77, 17, 'class1', 'evs', NULL, 'Food & Shelter', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(78, 17, 'class1', 'hindi', NULL, 'स्वर और व्यंजन', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(79, 17, 'class1', 'hindi', NULL, 'सरल शब्द', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(80, 17, 'class1', 'computer', NULL, 'Computer Parts', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(81, 17, 'class1', 'art', NULL, 'Lines & Shapes', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(82, 17, 'class2', 'english', NULL, 'Pronouns', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(83, 17, 'class2', 'maths', NULL, 'Place Value to 1000', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(84, 17, 'class2', 'science', NULL, 'Plants & Animals', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(85, 17, 'class2', 'social', NULL, 'Neighbourhood', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(86, 17, 'class2', 'hindi', NULL, 'मात्राएँ', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(87, 17, 'class2', 'computer', NULL, 'Keyboard & Mouse', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(88, 17, 'class2', 'art', NULL, 'Colour Mixing', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(89, 17, 'class3', 'english', NULL, 'Reading Comprehension', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(90, 17, 'class3', 'maths', NULL, 'Fractions', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(91, 17, 'class3', 'science', NULL, 'Matter & Energy', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(92, 17, 'class3', 'social', NULL, 'Local Government', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(93, 17, 'class4', 'english', NULL, 'Tenses', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(94, 17, 'class4', 'english', NULL, 'Creative Writing', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(95, 17, 'class4', 'maths', NULL, 'Large Numbers', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(96, 17, 'class4', 'maths', NULL, 'Factors & Multiples', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(97, 17, 'class4', 'science', NULL, 'Adaptations', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(98, 17, 'class4', 'science', NULL, 'Force & Simple Machines', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(99, 17, 'class4', 'social', NULL, 'India: Land & People', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(100, 17, 'class4', 'social', NULL, 'Government & Rights', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(101, 17, 'class4', 'hindi', NULL, 'काल', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(102, 17, 'class4', 'computer', NULL, 'Internet Safety', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(103, 17, 'class4', 'art', NULL, 'Perspective', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(104, 17, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(105, 17, 'class5', 'maths', NULL, 'Fractions & Decimals', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(106, 17, 'class5', 'science', NULL, 'Ecosystems', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(107, 17, 'class5', 'social', NULL, 'The Freedom Struggle', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(108, 17, 'class5', 'hindi', NULL, 'वाक्य रचना', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(109, 17, 'class5', 'computer', NULL, 'Scratch Coding Basics', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(110, 17, 'class5', 'art', NULL, 'Still Life Drawing', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(111, 18, 'nursery', 'english', NULL, 'A to Z', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(112, 18, 'nursery', 'maths', NULL, 'Numbers 1–10', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(113, 18, 'nursery', 'evs', NULL, 'My Body', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(114, 18, 'nursery', 'art', NULL, 'Colours', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(115, 18, 'lkg', 'english', NULL, 'Two-Letter Words', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(116, 18, 'lkg', 'phonics', NULL, 'Rhyming Words', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(117, 18, 'lkg', 'maths', NULL, 'More and Less', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(118, 18, 'lkg', 'evs', NULL, 'Healthy Habits', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(119, 18, 'ukg', 'english', NULL, 'CVC Words', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(120, 18, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(121, 18, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(122, 18, 'ukg', 'phonics', NULL, 'Word Families', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(123, 18, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(124, 18, 'ukg', 'maths', NULL, 'Add & Take Away', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(125, 18, 'ukg', 'evs', NULL, 'Living & Non-living', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(126, 18, 'ukg', 'evs', NULL, 'Our Helpers', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(127, 18, 'ukg', 'reading', NULL, 'Read a Short Story', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(128, 18, 'class1', 'english', NULL, 'Naming Words', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(129, 18, 'class1', 'maths', NULL, 'Place Value to 100', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(130, 18, 'class1', 'evs', NULL, 'Plants Around Us', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(131, 18, 'class1', 'hindi', NULL, 'स्वर और व्यंजन', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(132, 18, 'class1', 'computer', NULL, 'Computer Parts', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(133, 18, 'class1', 'art', NULL, 'Lines & Shapes', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(134, 18, 'class2', 'english', NULL, 'Picture Composition', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(135, 18, 'class2', 'maths', NULL, 'Multiplication', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(136, 18, 'class2', 'science', NULL, 'Our Body', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(137, 18, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(138, 18, 'class3', 'english', NULL, 'Reading Comprehension', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(139, 18, 'class3', 'maths', NULL, 'Multiplication & Division', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(140, 18, 'class3', 'maths', NULL, 'Fractions', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(141, 18, 'class3', 'science', NULL, 'Plant Systems', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(142, 18, 'class3', 'science', NULL, 'Matter & Energy', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(143, 18, 'class3', 'social', NULL, 'Maps & Directions', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(144, 18, 'class3', 'social', NULL, 'Local Government', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(145, 18, 'class3', 'hindi', NULL, 'संज्ञा और क्रिया', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(146, 18, 'class3', 'computer', NULL, 'Files & Folders', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(147, 18, 'class3', 'art', NULL, 'Pattern & Symmetry', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(148, 18, 'class4', 'english', NULL, 'Tenses', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(149, 18, 'class4', 'maths', NULL, 'Large Numbers', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(150, 18, 'class4', 'science', NULL, 'Adaptations', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(151, 18, 'class4', 'social', NULL, 'India: Land & People', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(152, 18, 'class4', 'hindi', NULL, 'काल', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(153, 18, 'class4', 'computer', NULL, 'Internet Safety', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(154, 18, 'class4', 'art', NULL, 'Perspective', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(155, 18, 'class5', 'english', NULL, 'Summary & Inference', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(156, 18, 'class5', 'maths', NULL, 'Geometry & Measurement', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(157, 18, 'class5', 'science', NULL, 'Energy Sources & Simple Circuits', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(158, 18, 'class5', 'social', NULL, 'Constitution & Democracy', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(159, 19, 'nursery', 'english', NULL, 'Picture Words', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(160, 19, 'nursery', 'maths', NULL, 'Shapes', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(161, 19, 'nursery', 'evs', NULL, 'Animals & Plants', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(162, 19, 'nursery', 'art', NULL, 'Finger Art', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(163, 19, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(164, 19, 'lkg', 'english', NULL, 'Two-Letter Words', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(165, 19, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(166, 19, 'lkg', 'phonics', NULL, 'Rhyming Words', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(167, 19, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(168, 19, 'lkg', 'maths', NULL, 'More and Less', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(169, 19, 'lkg', 'evs', NULL, 'My Family', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(170, 19, 'lkg', 'evs', NULL, 'Healthy Habits', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(171, 19, 'lkg', 'art', NULL, 'Colour & Pattern', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(172, 19, 'ukg', 'english', NULL, 'CVC Words', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(173, 19, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(174, 19, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(175, 19, 'ukg', 'evs', NULL, 'Living & Non-living', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(176, 19, 'ukg', 'reading', NULL, 'Read a Short Story', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(177, 19, 'class1', 'english', NULL, 'Sentence Building', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(178, 19, 'class1', 'maths', NULL, 'Addition & Subtraction', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(179, 19, 'class1', 'evs', NULL, 'Food & Shelter', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(180, 19, 'class1', 'hindi', NULL, 'सरल शब्द', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(181, 19, 'class2', 'english', NULL, 'Pronouns', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(182, 19, 'class2', 'english', NULL, 'Picture Composition', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(183, 19, 'class2', 'maths', NULL, 'Place Value to 1000', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(184, 19, 'class2', 'maths', NULL, 'Multiplication', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(185, 19, 'class2', 'science', NULL, 'Plants & Animals', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(186, 19, 'class2', 'science', NULL, 'Our Body', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(187, 19, 'class2', 'social', NULL, 'Neighbourhood', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(188, 19, 'class2', 'hindi', NULL, 'मात्राएँ', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(189, 19, 'class2', 'computer', NULL, 'Keyboard & Mouse', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(190, 19, 'class2', 'art', NULL, 'Colour Mixing', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(191, 19, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(192, 19, 'class3', 'maths', NULL, 'Multiplication & Division', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(193, 19, 'class3', 'science', NULL, 'Plant Systems', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(194, 19, 'class3', 'social', NULL, 'Maps & Directions', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(195, 19, 'class3', 'hindi', NULL, 'संज्ञा और क्रिया', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(196, 19, 'class3', 'computer', NULL, 'Files & Folders', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(197, 19, 'class3', 'art', NULL, 'Pattern & Symmetry', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(198, 19, 'class4', 'english', NULL, 'Creative Writing', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(199, 19, 'class4', 'maths', NULL, 'Factors & Multiples', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(200, 19, 'class4', 'science', NULL, 'Force & Simple Machines', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(201, 19, 'class4', 'social', NULL, 'Government & Rights', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(202, 19, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(203, 19, 'class5', 'english', NULL, 'Summary & Inference', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(204, 19, 'class5', 'maths', NULL, 'Fractions & Decimals', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(205, 19, 'class5', 'maths', NULL, 'Geometry & Measurement', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(206, 19, 'class5', 'science', NULL, 'Ecosystems', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(207, 19, 'class5', 'science', NULL, 'Energy Sources & Simple Circuits', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(208, 19, 'class5', 'social', NULL, 'The Freedom Struggle', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(209, 19, 'class5', 'social', NULL, 'Constitution & Democracy', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(210, 19, 'class5', 'hindi', NULL, 'वाक्य रचना', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(211, 19, 'class5', 'computer', NULL, 'Scratch Coding Basics', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(212, 19, 'class5', 'art', NULL, 'Still Life Drawing', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(213, 20, 'nursery', 'english', NULL, 'A to Z', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(214, 20, 'nursery', 'english', NULL, 'Picture Words', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(215, 20, 'nursery', 'maths', NULL, 'Numbers 1–10', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(216, 20, 'nursery', 'maths', NULL, 'Shapes', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(217, 20, 'nursery', 'evs', NULL, 'My Body', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(218, 20, 'nursery', 'evs', NULL, 'Animals & Plants', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(219, 20, 'nursery', 'art', NULL, 'Colours', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(220, 20, 'nursery', 'art', NULL, 'Finger Art', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(221, 20, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(222, 20, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(223, 20, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(224, 20, 'lkg', 'evs', NULL, 'My Family', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(225, 20, 'lkg', 'art', NULL, 'Colour & Pattern', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(226, 20, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(227, 20, 'ukg', 'phonics', NULL, 'Word Families', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(228, 20, 'ukg', 'maths', NULL, 'Add & Take Away', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(229, 20, 'ukg', 'evs', NULL, 'Our Helpers', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(230, 20, 'class1', 'english', NULL, 'Naming Words', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(231, 20, 'class1', 'english', NULL, 'Sentence Building', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(232, 20, 'class1', 'maths', NULL, 'Place Value to 100', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(233, 20, 'class1', 'maths', NULL, 'Addition & Subtraction', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(234, 20, 'class1', 'evs', NULL, 'Plants Around Us', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(235, 20, 'class1', 'evs', NULL, 'Food & Shelter', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(236, 20, 'class1', 'hindi', NULL, 'स्वर और व्यंजन', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(237, 20, 'class1', 'hindi', NULL, 'सरल शब्द', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(238, 20, 'class1', 'computer', NULL, 'Computer Parts', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(239, 20, 'class1', 'art', NULL, 'Lines & Shapes', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(240, 20, 'class2', 'english', NULL, 'Pronouns', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(241, 20, 'class2', 'maths', NULL, 'Place Value to 1000', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(242, 20, 'class2', 'science', NULL, 'Plants & Animals', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(243, 20, 'class2', 'social', NULL, 'Neighbourhood', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(244, 20, 'class2', 'hindi', NULL, 'मात्राएँ', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(245, 20, 'class2', 'computer', NULL, 'Keyboard & Mouse', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(246, 20, 'class2', 'art', NULL, 'Colour Mixing', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(247, 20, 'class3', 'english', NULL, 'Reading Comprehension', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(248, 20, 'class3', 'maths', NULL, 'Fractions', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(249, 20, 'class3', 'science', NULL, 'Matter & Energy', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(250, 20, 'class3', 'social', NULL, 'Local Government', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(251, 20, 'class4', 'english', NULL, 'Tenses', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(252, 20, 'class4', 'english', NULL, 'Creative Writing', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(253, 20, 'class4', 'maths', NULL, 'Large Numbers', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(254, 20, 'class4', 'maths', NULL, 'Factors & Multiples', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(255, 20, 'class4', 'science', NULL, 'Adaptations', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(256, 20, 'class4', 'science', NULL, 'Force & Simple Machines', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(257, 20, 'class4', 'social', NULL, 'India: Land & People', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(258, 20, 'class4', 'social', NULL, 'Government & Rights', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(259, 20, 'class4', 'hindi', NULL, 'काल', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(260, 20, 'class4', 'computer', NULL, 'Internet Safety', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(261, 20, 'class4', 'art', NULL, 'Perspective', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(262, 20, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(263, 20, 'class5', 'maths', NULL, 'Fractions & Decimals', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(264, 20, 'class5', 'science', NULL, 'Ecosystems', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(265, 20, 'class5', 'social', NULL, 'The Freedom Struggle', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(266, 20, 'class5', 'hindi', NULL, 'वाक्य रचना', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(267, 20, 'class5', 'computer', NULL, 'Scratch Coding Basics', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(268, 20, 'class5', 'art', NULL, 'Still Life Drawing', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(269, 23, 'nursery', 'english', NULL, 'A to Z', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(270, 23, 'nursery', 'maths', NULL, 'Numbers 1–10', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(271, 23, 'nursery', 'evs', NULL, 'My Body', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(272, 23, 'nursery', 'art', NULL, 'Colours', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(273, 23, 'lkg', 'english', NULL, 'Two-Letter Words', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(274, 23, 'lkg', 'phonics', NULL, 'Rhyming Words', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(275, 23, 'lkg', 'maths', NULL, 'More and Less', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(276, 23, 'lkg', 'evs', NULL, 'Healthy Habits', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(277, 23, 'ukg', 'english', NULL, 'CVC Words', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(278, 23, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(279, 23, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(280, 23, 'ukg', 'phonics', NULL, 'Word Families', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(281, 23, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(282, 23, 'ukg', 'maths', NULL, 'Add & Take Away', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(283, 23, 'ukg', 'evs', NULL, 'Living & Non-living', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(284, 23, 'ukg', 'evs', NULL, 'Our Helpers', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(285, 23, 'ukg', 'reading', NULL, 'Read a Short Story', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(286, 23, 'class1', 'english', NULL, 'Naming Words', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(287, 23, 'class1', 'maths', NULL, 'Place Value to 100', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(288, 23, 'class1', 'evs', NULL, 'Plants Around Us', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(289, 23, 'class1', 'hindi', NULL, 'स्वर और व्यंजन', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(290, 23, 'class1', 'computer', NULL, 'Computer Parts', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(291, 23, 'class1', 'art', NULL, 'Lines & Shapes', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(292, 23, 'class2', 'english', NULL, 'Picture Composition', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(293, 23, 'class2', 'maths', NULL, 'Multiplication', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(294, 23, 'class2', 'science', NULL, 'Our Body', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(295, 23, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(296, 23, 'class3', 'english', NULL, 'Reading Comprehension', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(297, 23, 'class3', 'maths', NULL, 'Multiplication & Division', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(298, 23, 'class3', 'maths', NULL, 'Fractions', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(299, 23, 'class3', 'science', NULL, 'Plant Systems', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(300, 23, 'class3', 'science', NULL, 'Matter & Energy', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(301, 23, 'class3', 'social', NULL, 'Maps & Directions', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(302, 23, 'class3', 'social', NULL, 'Local Government', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(303, 23, 'class3', 'hindi', NULL, 'संज्ञा और क्रिया', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(304, 23, 'class3', 'computer', NULL, 'Files & Folders', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(305, 23, 'class3', 'art', NULL, 'Pattern & Symmetry', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(306, 23, 'class4', 'english', NULL, 'Tenses', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(307, 23, 'class4', 'maths', NULL, 'Large Numbers', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(308, 23, 'class4', 'science', NULL, 'Adaptations', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(309, 23, 'class4', 'social', NULL, 'India: Land & People', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(310, 23, 'class4', 'hindi', NULL, 'काल', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(311, 23, 'class4', 'computer', NULL, 'Internet Safety', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(312, 23, 'class4', 'art', NULL, 'Perspective', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(313, 23, 'class5', 'english', NULL, 'Summary & Inference', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(314, 23, 'class5', 'maths', NULL, 'Geometry & Measurement', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(315, 23, 'class5', 'science', NULL, 'Energy Sources & Simple Circuits', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(316, 23, 'class5', 'social', NULL, 'Constitution & Democracy', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(317, 24, 'nursery', 'english', NULL, 'Picture Words', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(318, 24, 'nursery', 'maths', NULL, 'Shapes', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(319, 24, 'nursery', 'evs', NULL, 'Animals & Plants', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(320, 24, 'nursery', 'art', NULL, 'Finger Art', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(321, 24, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(322, 24, 'lkg', 'english', NULL, 'Two-Letter Words', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(323, 24, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(324, 24, 'lkg', 'phonics', NULL, 'Rhyming Words', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(325, 24, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(326, 24, 'lkg', 'maths', NULL, 'More and Less', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(327, 24, 'lkg', 'evs', NULL, 'My Family', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(328, 24, 'lkg', 'evs', NULL, 'Healthy Habits', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(329, 24, 'lkg', 'art', NULL, 'Colour & Pattern', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(330, 24, 'ukg', 'english', NULL, 'CVC Words', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(331, 24, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(332, 24, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(333, 24, 'ukg', 'evs', NULL, 'Living & Non-living', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(334, 24, 'ukg', 'reading', NULL, 'Read a Short Story', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(335, 24, 'class1', 'english', NULL, 'Sentence Building', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(336, 24, 'class1', 'maths', NULL, 'Addition & Subtraction', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(337, 24, 'class1', 'evs', NULL, 'Food & Shelter', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(338, 24, 'class1', 'hindi', NULL, 'सरल शब्द', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(339, 24, 'class2', 'english', NULL, 'Pronouns', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(340, 24, 'class2', 'english', NULL, 'Picture Composition', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(341, 24, 'class2', 'maths', NULL, 'Place Value to 1000', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(342, 24, 'class2', 'maths', NULL, 'Multiplication', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(343, 24, 'class2', 'science', NULL, 'Plants & Animals', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(344, 24, 'class2', 'science', NULL, 'Our Body', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(345, 24, 'class2', 'social', NULL, 'Neighbourhood', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(346, 24, 'class2', 'hindi', NULL, 'मात्राएँ', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(347, 24, 'class2', 'computer', NULL, 'Keyboard & Mouse', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(348, 24, 'class2', 'art', NULL, 'Colour Mixing', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(349, 24, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(350, 24, 'class3', 'maths', NULL, 'Multiplication & Division', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(351, 24, 'class3', 'science', NULL, 'Plant Systems', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(352, 24, 'class3', 'social', NULL, 'Maps & Directions', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(353, 24, 'class3', 'hindi', NULL, 'संज्ञा और क्रिया', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(354, 24, 'class3', 'computer', NULL, 'Files & Folders', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(355, 24, 'class3', 'art', NULL, 'Pattern & Symmetry', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(356, 24, 'class4', 'english', NULL, 'Creative Writing', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(357, 24, 'class4', 'maths', NULL, 'Factors & Multiples', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50');
INSERT INTO `lesson_progress` (`id`, `user_id`, `class_key`, `subject_key`, `lesson_id`, `lesson_title`, `status`, `score`, `completed_at`, `created_at`, `updated_at`) VALUES
(358, 24, 'class4', 'science', NULL, 'Force & Simple Machines', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(359, 24, 'class4', 'social', NULL, 'Government & Rights', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(360, 24, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(361, 24, 'class5', 'english', NULL, 'Summary & Inference', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(362, 24, 'class5', 'maths', NULL, 'Fractions & Decimals', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(363, 24, 'class5', 'maths', NULL, 'Geometry & Measurement', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(364, 24, 'class5', 'science', NULL, 'Ecosystems', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(365, 24, 'class5', 'science', NULL, 'Energy Sources & Simple Circuits', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(366, 24, 'class5', 'social', NULL, 'The Freedom Struggle', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(367, 24, 'class5', 'social', NULL, 'Constitution & Democracy', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(368, 24, 'class5', 'hindi', NULL, 'वाक्य रचना', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(369, 24, 'class5', 'computer', NULL, 'Scratch Coding Basics', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(370, 24, 'class5', 'art', NULL, 'Still Life Drawing', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(371, 25, 'nursery', 'english', NULL, 'A to Z', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(372, 25, 'nursery', 'english', NULL, 'Picture Words', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(373, 25, 'nursery', 'maths', NULL, 'Numbers 1–10', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(374, 25, 'nursery', 'maths', NULL, 'Shapes', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(375, 25, 'nursery', 'evs', NULL, 'My Body', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(376, 25, 'nursery', 'evs', NULL, 'Animals & Plants', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(377, 25, 'nursery', 'art', NULL, 'Colours', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(378, 25, 'nursery', 'art', NULL, 'Finger Art', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(379, 25, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(380, 25, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(381, 25, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(382, 25, 'lkg', 'evs', NULL, 'My Family', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(383, 25, 'lkg', 'art', NULL, 'Colour & Pattern', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(384, 25, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(385, 25, 'ukg', 'phonics', NULL, 'Word Families', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(386, 25, 'ukg', 'maths', NULL, 'Add & Take Away', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(387, 25, 'ukg', 'evs', NULL, 'Our Helpers', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(388, 25, 'class1', 'english', NULL, 'Naming Words', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(389, 25, 'class1', 'english', NULL, 'Sentence Building', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(390, 25, 'class1', 'maths', NULL, 'Place Value to 100', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(391, 25, 'class1', 'maths', NULL, 'Addition & Subtraction', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(392, 25, 'class1', 'evs', NULL, 'Plants Around Us', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(393, 25, 'class1', 'evs', NULL, 'Food & Shelter', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(394, 25, 'class1', 'hindi', NULL, 'स्वर और व्यंजन', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(395, 25, 'class1', 'hindi', NULL, 'सरल शब्द', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(396, 25, 'class1', 'computer', NULL, 'Computer Parts', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(397, 25, 'class1', 'art', NULL, 'Lines & Shapes', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(398, 25, 'class2', 'english', NULL, 'Pronouns', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(399, 25, 'class2', 'maths', NULL, 'Place Value to 1000', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(400, 25, 'class2', 'science', NULL, 'Plants & Animals', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(401, 25, 'class2', 'social', NULL, 'Neighbourhood', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(402, 25, 'class2', 'hindi', NULL, 'मात्राएँ', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(403, 25, 'class2', 'computer', NULL, 'Keyboard & Mouse', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(404, 25, 'class2', 'art', NULL, 'Colour Mixing', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(405, 25, 'class3', 'english', NULL, 'Reading Comprehension', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(406, 25, 'class3', 'maths', NULL, 'Fractions', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(407, 25, 'class3', 'science', NULL, 'Matter & Energy', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(408, 25, 'class3', 'social', NULL, 'Local Government', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(409, 25, 'class4', 'english', NULL, 'Tenses', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(410, 25, 'class4', 'english', NULL, 'Creative Writing', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(411, 25, 'class4', 'maths', NULL, 'Large Numbers', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(412, 25, 'class4', 'maths', NULL, 'Factors & Multiples', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(413, 25, 'class4', 'science', NULL, 'Adaptations', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(414, 25, 'class4', 'science', NULL, 'Force & Simple Machines', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(415, 25, 'class4', 'social', NULL, 'India: Land & People', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(416, 25, 'class4', 'social', NULL, 'Government & Rights', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(417, 25, 'class4', 'hindi', NULL, 'काल', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(418, 25, 'class4', 'computer', NULL, 'Internet Safety', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(419, 25, 'class4', 'art', NULL, 'Perspective', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(420, 25, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(421, 25, 'class5', 'maths', NULL, 'Fractions & Decimals', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(422, 25, 'class5', 'science', NULL, 'Ecosystems', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(423, 25, 'class5', 'social', NULL, 'The Freedom Struggle', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(424, 25, 'class5', 'hindi', NULL, 'वाक्य रचना', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(425, 25, 'class5', 'computer', NULL, 'Scratch Coding Basics', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(426, 25, 'class5', 'art', NULL, 'Still Life Drawing', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(427, 27, 'nursery', 'english', NULL, 'A to Z', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(428, 27, 'nursery', 'maths', NULL, 'Numbers 1–10', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(429, 27, 'nursery', 'evs', NULL, 'My Body', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(430, 27, 'nursery', 'art', NULL, 'Colours', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(431, 27, 'lkg', 'english', NULL, 'Two-Letter Words', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(432, 27, 'lkg', 'phonics', NULL, 'Rhyming Words', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(433, 27, 'lkg', 'maths', NULL, 'More and Less', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(434, 27, 'lkg', 'evs', NULL, 'Healthy Habits', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(435, 27, 'ukg', 'english', NULL, 'CVC Words', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(436, 27, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(437, 27, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(438, 27, 'ukg', 'phonics', NULL, 'Word Families', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(439, 27, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(440, 27, 'ukg', 'maths', NULL, 'Add & Take Away', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(441, 27, 'ukg', 'evs', NULL, 'Living & Non-living', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(442, 27, 'ukg', 'evs', NULL, 'Our Helpers', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(443, 27, 'ukg', 'reading', NULL, 'Read a Short Story', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(444, 27, 'class1', 'english', NULL, 'Naming Words', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(445, 27, 'class1', 'maths', NULL, 'Place Value to 100', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(446, 27, 'class1', 'evs', NULL, 'Plants Around Us', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(447, 27, 'class1', 'hindi', NULL, 'स्वर और व्यंजन', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(448, 27, 'class1', 'computer', NULL, 'Computer Parts', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(449, 27, 'class1', 'art', NULL, 'Lines & Shapes', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(450, 27, 'class2', 'english', NULL, 'Picture Composition', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(451, 27, 'class2', 'maths', NULL, 'Multiplication', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(452, 27, 'class2', 'science', NULL, 'Our Body', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(453, 27, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(454, 27, 'class3', 'english', NULL, 'Reading Comprehension', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(455, 27, 'class3', 'maths', NULL, 'Multiplication & Division', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(456, 27, 'class3', 'maths', NULL, 'Fractions', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(457, 27, 'class3', 'science', NULL, 'Plant Systems', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(458, 27, 'class3', 'science', NULL, 'Matter & Energy', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(459, 27, 'class3', 'social', NULL, 'Maps & Directions', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(460, 27, 'class3', 'social', NULL, 'Local Government', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(461, 27, 'class3', 'hindi', NULL, 'संज्ञा और क्रिया', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(462, 27, 'class3', 'computer', NULL, 'Files & Folders', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(463, 27, 'class3', 'art', NULL, 'Pattern & Symmetry', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(464, 27, 'class4', 'english', NULL, 'Tenses', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(465, 27, 'class4', 'maths', NULL, 'Large Numbers', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(466, 27, 'class4', 'science', NULL, 'Adaptations', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(467, 27, 'class4', 'social', NULL, 'India: Land & People', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(468, 27, 'class4', 'hindi', NULL, 'काल', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(469, 27, 'class4', 'computer', NULL, 'Internet Safety', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(470, 27, 'class4', 'art', NULL, 'Perspective', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(471, 27, 'class5', 'english', NULL, 'Summary & Inference', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(472, 27, 'class5', 'maths', NULL, 'Geometry & Measurement', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(473, 27, 'class5', 'science', NULL, 'Energy Sources & Simple Circuits', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(474, 27, 'class5', 'social', NULL, 'Constitution & Democracy', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(475, 28, 'nursery', 'english', NULL, 'Picture Words', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(476, 28, 'nursery', 'maths', NULL, 'Shapes', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(477, 28, 'nursery', 'evs', NULL, 'Animals & Plants', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(478, 28, 'nursery', 'art', NULL, 'Finger Art', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(479, 28, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(480, 28, 'lkg', 'english', NULL, 'Two-Letter Words', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(481, 28, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(482, 28, 'lkg', 'phonics', NULL, 'Rhyming Words', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(483, 28, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(484, 28, 'lkg', 'maths', NULL, 'More and Less', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(485, 28, 'lkg', 'evs', NULL, 'My Family', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(486, 28, 'lkg', 'evs', NULL, 'Healthy Habits', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(487, 28, 'lkg', 'art', NULL, 'Colour & Pattern', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(488, 28, 'ukg', 'english', NULL, 'CVC Words', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(489, 28, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(490, 28, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(491, 28, 'ukg', 'evs', NULL, 'Living & Non-living', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(492, 28, 'ukg', 'reading', NULL, 'Read a Short Story', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(493, 28, 'class1', 'english', NULL, 'Sentence Building', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(494, 28, 'class1', 'maths', NULL, 'Addition & Subtraction', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(495, 28, 'class1', 'evs', NULL, 'Food & Shelter', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(496, 28, 'class1', 'hindi', NULL, 'सरल शब्द', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(497, 28, 'class2', 'english', NULL, 'Pronouns', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(498, 28, 'class2', 'english', NULL, 'Picture Composition', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(499, 28, 'class2', 'maths', NULL, 'Place Value to 1000', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(500, 28, 'class2', 'maths', NULL, 'Multiplication', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(501, 28, 'class2', 'science', NULL, 'Plants & Animals', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(502, 28, 'class2', 'science', NULL, 'Our Body', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(503, 28, 'class2', 'social', NULL, 'Neighbourhood', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(504, 28, 'class2', 'hindi', NULL, 'मात्राएँ', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(505, 28, 'class2', 'computer', NULL, 'Keyboard & Mouse', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(506, 28, 'class2', 'art', NULL, 'Colour Mixing', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(507, 28, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(508, 28, 'class3', 'maths', NULL, 'Multiplication & Division', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(509, 28, 'class3', 'science', NULL, 'Plant Systems', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(510, 28, 'class3', 'social', NULL, 'Maps & Directions', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(511, 28, 'class3', 'hindi', NULL, 'संज्ञा और क्रिया', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(512, 28, 'class3', 'computer', NULL, 'Files & Folders', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(513, 28, 'class3', 'art', NULL, 'Pattern & Symmetry', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(514, 28, 'class4', 'english', NULL, 'Creative Writing', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(515, 28, 'class4', 'maths', NULL, 'Factors & Multiples', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(516, 28, 'class4', 'science', NULL, 'Force & Simple Machines', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(517, 28, 'class4', 'social', NULL, 'Government & Rights', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(518, 28, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(519, 28, 'class5', 'english', NULL, 'Summary & Inference', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(520, 28, 'class5', 'maths', NULL, 'Fractions & Decimals', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(521, 28, 'class5', 'maths', NULL, 'Geometry & Measurement', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(522, 28, 'class5', 'science', NULL, 'Ecosystems', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(523, 28, 'class5', 'science', NULL, 'Energy Sources & Simple Circuits', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(524, 28, 'class5', 'social', NULL, 'The Freedom Struggle', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(525, 28, 'class5', 'social', NULL, 'Constitution & Democracy', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(526, 28, 'class5', 'hindi', NULL, 'वाक्य रचना', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(527, 28, 'class5', 'computer', NULL, 'Scratch Coding Basics', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(528, 28, 'class5', 'art', NULL, 'Still Life Drawing', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(529, 29, 'nursery', 'english', NULL, 'A to Z', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(530, 29, 'nursery', 'english', NULL, 'Picture Words', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(531, 29, 'nursery', 'maths', NULL, 'Numbers 1–10', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(532, 29, 'nursery', 'maths', NULL, 'Shapes', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(533, 29, 'nursery', 'evs', NULL, 'My Body', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(534, 29, 'nursery', 'evs', NULL, 'Animals & Plants', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(535, 29, 'nursery', 'art', NULL, 'Colours', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(536, 29, 'nursery', 'art', NULL, 'Finger Art', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(537, 29, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(538, 29, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(539, 29, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(540, 29, 'lkg', 'evs', NULL, 'My Family', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(541, 29, 'lkg', 'art', NULL, 'Colour & Pattern', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(542, 29, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(543, 29, 'ukg', 'phonics', NULL, 'Word Families', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(544, 29, 'ukg', 'maths', NULL, 'Add & Take Away', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(545, 29, 'ukg', 'evs', NULL, 'Our Helpers', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(546, 29, 'class1', 'english', NULL, 'Naming Words', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(547, 29, 'class1', 'english', NULL, 'Sentence Building', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(548, 29, 'class1', 'maths', NULL, 'Place Value to 100', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(549, 29, 'class1', 'maths', NULL, 'Addition & Subtraction', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(550, 29, 'class1', 'evs', NULL, 'Plants Around Us', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(551, 29, 'class1', 'evs', NULL, 'Food & Shelter', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(552, 29, 'class1', 'hindi', NULL, 'स्वर और व्यंजन', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(553, 29, 'class1', 'hindi', NULL, 'सरल शब्द', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(554, 29, 'class1', 'computer', NULL, 'Computer Parts', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(555, 29, 'class1', 'art', NULL, 'Lines & Shapes', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(556, 29, 'class2', 'english', NULL, 'Pronouns', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(557, 29, 'class2', 'maths', NULL, 'Place Value to 1000', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(558, 29, 'class2', 'science', NULL, 'Plants & Animals', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(559, 29, 'class2', 'social', NULL, 'Neighbourhood', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(560, 29, 'class2', 'hindi', NULL, 'मात्राएँ', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(561, 29, 'class2', 'computer', NULL, 'Keyboard & Mouse', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(562, 29, 'class2', 'art', NULL, 'Colour Mixing', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(563, 29, 'class3', 'english', NULL, 'Reading Comprehension', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(564, 29, 'class3', 'maths', NULL, 'Fractions', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(565, 29, 'class3', 'science', NULL, 'Matter & Energy', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(566, 29, 'class3', 'social', NULL, 'Local Government', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(567, 29, 'class4', 'english', NULL, 'Tenses', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(568, 29, 'class4', 'english', NULL, 'Creative Writing', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(569, 29, 'class4', 'maths', NULL, 'Large Numbers', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(570, 29, 'class4', 'maths', NULL, 'Factors & Multiples', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(571, 29, 'class4', 'science', NULL, 'Adaptations', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(572, 29, 'class4', 'science', NULL, 'Force & Simple Machines', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(573, 29, 'class4', 'social', NULL, 'India: Land & People', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(574, 29, 'class4', 'social', NULL, 'Government & Rights', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(575, 29, 'class4', 'hindi', NULL, 'काल', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(576, 29, 'class4', 'computer', NULL, 'Internet Safety', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(577, 29, 'class4', 'art', NULL, 'Perspective', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(578, 29, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(579, 29, 'class5', 'maths', NULL, 'Fractions & Decimals', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(580, 29, 'class5', 'science', NULL, 'Ecosystems', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(581, 29, 'class5', 'social', NULL, 'The Freedom Struggle', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(582, 29, 'class5', 'hindi', NULL, 'वाक्य रचना', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(583, 29, 'class5', 'computer', NULL, 'Scratch Coding Basics', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(584, 29, 'class5', 'art', NULL, 'Still Life Drawing', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(585, 30, 'nursery', 'english', NULL, 'A to Z', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(586, 30, 'nursery', 'maths', NULL, 'Numbers 1–10', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(587, 30, 'nursery', 'evs', NULL, 'My Body', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(588, 30, 'nursery', 'art', NULL, 'Colours', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(589, 30, 'lkg', 'english', NULL, 'Two-Letter Words', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(590, 30, 'lkg', 'phonics', NULL, 'Rhyming Words', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(591, 30, 'lkg', 'maths', NULL, 'More and Less', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(592, 30, 'lkg', 'evs', NULL, 'Healthy Habits', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(593, 30, 'ukg', 'english', NULL, 'CVC Words', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(594, 30, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(595, 30, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(596, 30, 'ukg', 'phonics', NULL, 'Word Families', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(597, 30, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(598, 30, 'ukg', 'maths', NULL, 'Add & Take Away', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(599, 30, 'ukg', 'evs', NULL, 'Living & Non-living', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(600, 30, 'ukg', 'evs', NULL, 'Our Helpers', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(601, 30, 'ukg', 'reading', NULL, 'Read a Short Story', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(602, 30, 'class1', 'english', NULL, 'Naming Words', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(603, 30, 'class1', 'maths', NULL, 'Place Value to 100', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(604, 30, 'class1', 'evs', NULL, 'Plants Around Us', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(605, 30, 'class1', 'hindi', NULL, 'स्वर और व्यंजन', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(606, 30, 'class1', 'computer', NULL, 'Computer Parts', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(607, 30, 'class1', 'art', NULL, 'Lines & Shapes', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(608, 30, 'class2', 'english', NULL, 'Picture Composition', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(609, 30, 'class2', 'maths', NULL, 'Multiplication', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(610, 30, 'class2', 'science', NULL, 'Our Body', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(611, 30, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(612, 30, 'class3', 'english', NULL, 'Reading Comprehension', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(613, 30, 'class3', 'maths', NULL, 'Multiplication & Division', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(614, 30, 'class3', 'maths', NULL, 'Fractions', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(615, 30, 'class3', 'science', NULL, 'Plant Systems', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(616, 30, 'class3', 'science', NULL, 'Matter & Energy', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(617, 30, 'class3', 'social', NULL, 'Maps & Directions', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(618, 30, 'class3', 'social', NULL, 'Local Government', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(619, 30, 'class3', 'hindi', NULL, 'संज्ञा और क्रिया', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(620, 30, 'class3', 'computer', NULL, 'Files & Folders', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(621, 30, 'class3', 'art', NULL, 'Pattern & Symmetry', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(622, 30, 'class4', 'english', NULL, 'Tenses', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(623, 30, 'class4', 'maths', NULL, 'Large Numbers', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(624, 30, 'class4', 'science', NULL, 'Adaptations', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(625, 30, 'class4', 'social', NULL, 'India: Land & People', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(626, 30, 'class4', 'hindi', NULL, 'काल', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(627, 30, 'class4', 'computer', NULL, 'Internet Safety', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(628, 30, 'class4', 'art', NULL, 'Perspective', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(629, 30, 'class5', 'english', NULL, 'Summary & Inference', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(630, 30, 'class5', 'maths', NULL, 'Geometry & Measurement', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(631, 30, 'class5', 'science', NULL, 'Energy Sources & Simple Circuits', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(632, 30, 'class5', 'social', NULL, 'Constitution & Democracy', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(633, 31, 'nursery', 'english', NULL, 'Picture Words', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(634, 31, 'nursery', 'maths', NULL, 'Shapes', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(635, 31, 'nursery', 'evs', NULL, 'Animals & Plants', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(636, 31, 'nursery', 'art', NULL, 'Finger Art', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(637, 31, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(638, 31, 'lkg', 'english', NULL, 'Two-Letter Words', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(639, 31, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(640, 31, 'lkg', 'phonics', NULL, 'Rhyming Words', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(641, 31, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(642, 31, 'lkg', 'maths', NULL, 'More and Less', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(643, 31, 'lkg', 'evs', NULL, 'My Family', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(644, 31, 'lkg', 'evs', NULL, 'Healthy Habits', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(645, 31, 'lkg', 'art', NULL, 'Colour & Pattern', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(646, 31, 'ukg', 'english', NULL, 'CVC Words', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(647, 31, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(648, 31, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(649, 31, 'ukg', 'evs', NULL, 'Living & Non-living', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(650, 31, 'ukg', 'reading', NULL, 'Read a Short Story', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(651, 31, 'class1', 'english', NULL, 'Sentence Building', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(652, 31, 'class1', 'maths', NULL, 'Addition & Subtraction', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(653, 31, 'class1', 'evs', NULL, 'Food & Shelter', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(654, 31, 'class1', 'hindi', NULL, 'सरल शब्द', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(655, 31, 'class2', 'english', NULL, 'Pronouns', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(656, 31, 'class2', 'english', NULL, 'Picture Composition', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(657, 31, 'class2', 'maths', NULL, 'Place Value to 1000', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(658, 31, 'class2', 'maths', NULL, 'Multiplication', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(659, 31, 'class2', 'science', NULL, 'Plants & Animals', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(660, 31, 'class2', 'science', NULL, 'Our Body', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(661, 31, 'class2', 'social', NULL, 'Neighbourhood', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(662, 31, 'class2', 'hindi', NULL, 'मात्राएँ', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(663, 31, 'class2', 'computer', NULL, 'Keyboard & Mouse', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(664, 31, 'class2', 'art', NULL, 'Colour Mixing', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(665, 31, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(666, 31, 'class3', 'maths', NULL, 'Multiplication & Division', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(667, 31, 'class3', 'science', NULL, 'Plant Systems', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(668, 31, 'class3', 'social', NULL, 'Maps & Directions', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(669, 31, 'class3', 'hindi', NULL, 'संज्ञा और क्रिया', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(670, 31, 'class3', 'computer', NULL, 'Files & Folders', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(671, 31, 'class3', 'art', NULL, 'Pattern & Symmetry', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(672, 31, 'class4', 'english', NULL, 'Creative Writing', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(673, 31, 'class4', 'maths', NULL, 'Factors & Multiples', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(674, 31, 'class4', 'science', NULL, 'Force & Simple Machines', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(675, 31, 'class4', 'social', NULL, 'Government & Rights', 'completed', 100, '2026-09-17 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(676, 31, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(677, 31, 'class5', 'english', NULL, 'Summary & Inference', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(678, 31, 'class5', 'maths', NULL, 'Fractions & Decimals', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(679, 31, 'class5', 'maths', NULL, 'Geometry & Measurement', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(680, 31, 'class5', 'science', NULL, 'Ecosystems', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(681, 31, 'class5', 'science', NULL, 'Energy Sources & Simple Circuits', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(682, 31, 'class5', 'social', NULL, 'The Freedom Struggle', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(683, 31, 'class5', 'social', NULL, 'Constitution & Democracy', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(684, 31, 'class5', 'hindi', NULL, 'वाक्य रचना', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(685, 31, 'class5', 'computer', NULL, 'Scratch Coding Basics', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(686, 31, 'class5', 'art', NULL, 'Still Life Drawing', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(687, 32, 'nursery', 'english', NULL, 'A to Z', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(688, 32, 'nursery', 'english', NULL, 'Picture Words', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(689, 32, 'nursery', 'maths', NULL, 'Numbers 1–10', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(690, 32, 'nursery', 'maths', NULL, 'Shapes', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(691, 32, 'nursery', 'evs', NULL, 'My Body', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(692, 32, 'nursery', 'evs', NULL, 'Animals & Plants', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(693, 32, 'nursery', 'art', NULL, 'Colours', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(694, 32, 'nursery', 'art', NULL, 'Finger Art', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(695, 32, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(696, 32, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(697, 32, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(698, 32, 'lkg', 'evs', NULL, 'My Family', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(699, 32, 'lkg', 'art', NULL, 'Colour & Pattern', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(700, 32, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(701, 32, 'ukg', 'phonics', NULL, 'Word Families', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(702, 32, 'ukg', 'maths', NULL, 'Add & Take Away', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(703, 32, 'ukg', 'evs', NULL, 'Our Helpers', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(704, 32, 'class1', 'english', NULL, 'Naming Words', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(705, 32, 'class1', 'english', NULL, 'Sentence Building', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(706, 32, 'class1', 'maths', NULL, 'Place Value to 100', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(707, 32, 'class1', 'maths', NULL, 'Addition & Subtraction', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(708, 32, 'class1', 'evs', NULL, 'Plants Around Us', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(709, 32, 'class1', 'evs', NULL, 'Food & Shelter', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(710, 32, 'class1', 'hindi', NULL, 'स्वर और व्यंजन', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(711, 32, 'class1', 'hindi', NULL, 'सरल शब्द', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(712, 32, 'class1', 'computer', NULL, 'Computer Parts', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(713, 32, 'class1', 'art', NULL, 'Lines & Shapes', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50');
INSERT INTO `lesson_progress` (`id`, `user_id`, `class_key`, `subject_key`, `lesson_id`, `lesson_title`, `status`, `score`, `completed_at`, `created_at`, `updated_at`) VALUES
(714, 32, 'class2', 'english', NULL, 'Pronouns', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(715, 32, 'class2', 'maths', NULL, 'Place Value to 1000', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(716, 32, 'class2', 'science', NULL, 'Plants & Animals', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(717, 32, 'class2', 'social', NULL, 'Neighbourhood', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(718, 32, 'class2', 'hindi', NULL, 'मात्राएँ', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(719, 32, 'class2', 'computer', NULL, 'Keyboard & Mouse', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(720, 32, 'class2', 'art', NULL, 'Colour Mixing', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(721, 32, 'class3', 'english', NULL, 'Reading Comprehension', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(722, 32, 'class3', 'maths', NULL, 'Fractions', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(723, 32, 'class3', 'science', NULL, 'Matter & Energy', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(724, 32, 'class3', 'social', NULL, 'Local Government', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(725, 32, 'class4', 'english', NULL, 'Tenses', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(726, 32, 'class4', 'english', NULL, 'Creative Writing', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(727, 32, 'class4', 'maths', NULL, 'Large Numbers', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(728, 32, 'class4', 'maths', NULL, 'Factors & Multiples', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(729, 32, 'class4', 'science', NULL, 'Adaptations', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(730, 32, 'class4', 'science', NULL, 'Force & Simple Machines', 'completed', 100, '2026-09-15 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(731, 32, 'class4', 'social', NULL, 'India: Land & People', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(732, 32, 'class4', 'social', NULL, 'Government & Rights', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(733, 32, 'class4', 'hindi', NULL, 'काल', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(734, 32, 'class4', 'computer', NULL, 'Internet Safety', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(735, 32, 'class4', 'art', NULL, 'Perspective', 'completed', 100, '2026-09-21 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(736, 32, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(737, 32, 'class5', 'maths', NULL, 'Fractions & Decimals', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(738, 32, 'class5', 'science', NULL, 'Ecosystems', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(739, 32, 'class5', 'social', NULL, 'The Freedom Struggle', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(740, 32, 'class5', 'hindi', NULL, 'वाक्य रचना', 'completed', 100, '2026-09-20 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(741, 32, 'class5', 'computer', NULL, 'Scratch Coding Basics', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(742, 32, 'class5', 'art', NULL, 'Still Life Drawing', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(743, 33, 'nursery', 'english', NULL, 'A to Z', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(744, 33, 'nursery', 'maths', NULL, 'Numbers 1–10', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(745, 33, 'nursery', 'evs', NULL, 'My Body', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(746, 33, 'nursery', 'art', NULL, 'Colours', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(747, 33, 'lkg', 'english', NULL, 'Two-Letter Words', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(748, 33, 'lkg', 'phonics', NULL, 'Rhyming Words', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(749, 33, 'lkg', 'maths', NULL, 'More and Less', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(750, 33, 'lkg', 'evs', NULL, 'Healthy Habits', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(751, 33, 'ukg', 'english', NULL, 'CVC Words', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(752, 33, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(753, 33, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(754, 33, 'ukg', 'phonics', NULL, 'Word Families', 'completed', 100, '2026-09-18 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(755, 33, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(756, 33, 'ukg', 'maths', NULL, 'Add & Take Away', 'completed', 100, '2026-09-13 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(757, 33, 'ukg', 'evs', NULL, 'Living & Non-living', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(758, 33, 'ukg', 'evs', NULL, 'Our Helpers', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(759, 33, 'ukg', 'reading', NULL, 'Read a Short Story', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(760, 33, 'class1', 'english', NULL, 'Naming Words', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(761, 33, 'class1', 'maths', NULL, 'Place Value to 100', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(762, 33, 'class1', 'evs', NULL, 'Plants Around Us', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(763, 33, 'class1', 'hindi', NULL, 'स्वर और व्यंजन', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(764, 33, 'class1', 'computer', NULL, 'Computer Parts', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(765, 33, 'class1', 'art', NULL, 'Lines & Shapes', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(766, 33, 'class2', 'english', NULL, 'Picture Composition', 'completed', 100, '2026-09-16 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(767, 33, 'class2', 'maths', NULL, 'Multiplication', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(768, 33, 'class2', 'science', NULL, 'Our Body', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(769, 33, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(770, 33, 'class3', 'english', NULL, 'Reading Comprehension', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(771, 33, 'class3', 'maths', NULL, 'Multiplication & Division', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(772, 33, 'class3', 'maths', NULL, 'Fractions', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(773, 33, 'class3', 'science', NULL, 'Plant Systems', 'completed', 100, '2026-09-23 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(774, 33, 'class3', 'science', NULL, 'Matter & Energy', 'completed', 100, '2026-09-10 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(775, 33, 'class3', 'social', NULL, 'Maps & Directions', 'completed', 100, '2026-09-08 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(776, 33, 'class3', 'social', NULL, 'Local Government', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(777, 33, 'class3', 'hindi', NULL, 'संज्ञा और क्रिया', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(778, 33, 'class3', 'computer', NULL, 'Files & Folders', 'completed', 100, '2026-09-06 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(779, 33, 'class3', 'art', NULL, 'Pattern & Symmetry', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(780, 33, 'class4', 'english', NULL, 'Tenses', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(781, 33, 'class4', 'maths', NULL, 'Large Numbers', 'completed', 100, '2026-09-05 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(782, 33, 'class4', 'science', NULL, 'Adaptations', 'completed', 100, '2026-09-12 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(783, 33, 'class4', 'social', NULL, 'India: Land & People', 'completed', 100, '2026-09-11 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(784, 33, 'class4', 'hindi', NULL, 'काल', 'completed', 100, '2026-09-19 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(785, 33, 'class4', 'computer', NULL, 'Internet Safety', 'completed', 100, '2026-09-22 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(786, 33, 'class4', 'art', NULL, 'Perspective', 'completed', 100, '2026-09-14 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(787, 33, 'class5', 'english', NULL, 'Summary & Inference', 'completed', 100, '2026-09-07 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(788, 33, 'class5', 'maths', NULL, 'Geometry & Measurement', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(789, 33, 'class5', 'science', NULL, 'Energy Sources & Simple Circuits', 'completed', 100, '2026-09-09 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(790, 33, 'class5', 'social', NULL, 'Constitution & Democracy', 'completed', 100, '2026-09-24 07:16:50', '2026-09-25 07:16:50', '2026-09-25 07:16:50'),
(791, 72, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(792, 72, 'lkg', 'english', NULL, 'Two-Letter Words', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(793, 72, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(794, 72, 'lkg', 'phonics', NULL, 'Rhyming Words', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(795, 72, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(796, 72, 'lkg', 'evs', NULL, 'My Family', 'completed', 95, '2026-09-15 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(797, 72, 'lkg', 'art', NULL, 'Colour & Pattern', 'completed', 96, '2026-09-13 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(798, 73, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(799, 73, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(800, 73, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(801, 73, 'lkg', 'evs', NULL, 'Healthy Habits', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(802, 74, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(803, 74, 'lkg', 'english', NULL, 'Two-Letter Words', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(804, 74, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(805, 74, 'lkg', 'phonics', NULL, 'Rhyming Words', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(806, 74, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(807, 74, 'lkg', 'maths', NULL, 'More and Less', 'completed', 95, '2026-09-15 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(808, 74, 'lkg', 'art', NULL, 'Colour & Pattern', 'completed', 96, '2026-09-13 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(809, 75, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(810, 75, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(811, 75, 'lkg', 'maths', NULL, 'Numbers 1–50', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(812, 76, 'lkg', 'english', NULL, 'Capital & Small Letters', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(813, 76, 'lkg', 'phonics', NULL, 'Beginning Sounds', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(814, 76, 'lkg', 'evs', NULL, 'My Family', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(815, 77, 'ukg', 'english', NULL, 'CVC Words', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:00', '2026-09-26 10:33:00'),
(816, 77, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(817, 77, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(818, 77, 'ukg', 'phonics', NULL, 'Word Families', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(819, 77, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(820, 77, 'ukg', 'maths', NULL, 'Add & Take Away', 'completed', 95, '2026-09-15 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(821, 77, 'ukg', 'evs', NULL, 'Our Helpers', 'completed', 96, '2026-09-13 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(822, 77, 'ukg', 'reading', NULL, 'Read a Short Story', 'completed', 97, '2026-09-11 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(823, 78, 'ukg', 'english', NULL, 'CVC Words', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(824, 78, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(825, 78, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(826, 78, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(827, 78, 'ukg', 'evs', NULL, 'Living & Non-living', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(828, 79, 'ukg', 'english', NULL, 'CVC Words', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(829, 79, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(830, 79, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(831, 79, 'ukg', 'phonics', NULL, 'Word Families', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(832, 79, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(833, 79, 'ukg', 'maths', NULL, 'Add & Take Away', 'completed', 95, '2026-09-15 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(834, 79, 'ukg', 'evs', NULL, 'Living & Non-living', 'completed', 96, '2026-09-13 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(835, 79, 'ukg', 'reading', NULL, 'Read a Short Story', 'completed', 97, '2026-09-11 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(836, 80, 'ukg', 'english', NULL, 'CVC Words', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(837, 80, 'ukg', 'phonics', NULL, 'Vowel Sounds', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(838, 80, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(839, 81, 'ukg', 'english', NULL, 'CVC Words', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(840, 81, 'ukg', 'english', NULL, 'Simple Sentences', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(841, 81, 'ukg', 'maths', NULL, 'Numbers 1–100', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(842, 81, 'ukg', 'evs', NULL, 'Our Helpers', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(843, 82, 'class1', 'english', NULL, 'Naming Words', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(844, 82, 'class1', 'english', NULL, 'Sentence Building', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(845, 82, 'class1', 'maths', NULL, 'Place Value to 100', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(846, 82, 'class1', 'maths', NULL, 'Addition & Subtraction', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(847, 82, 'class1', 'evs', NULL, 'Plants Around Us', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(848, 82, 'class1', 'hindi', NULL, 'स्वर और व्यंजन', 'completed', 95, '2026-09-15 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(849, 82, 'class1', 'computer', NULL, 'Computer Parts', 'completed', 96, '2026-09-13 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(850, 82, 'class1', 'art', NULL, 'Lines & Shapes', 'completed', 97, '2026-09-11 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(851, 83, 'class1', 'english', NULL, 'Naming Words', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(852, 83, 'class1', 'maths', NULL, 'Place Value to 100', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(853, 83, 'class1', 'evs', NULL, 'Plants Around Us', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(854, 83, 'class1', 'hindi', NULL, 'स्वर और व्यंजन', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(855, 83, 'class1', 'computer', NULL, 'Computer Parts', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(856, 84, 'class1', 'english', NULL, 'Naming Words', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(857, 84, 'class1', 'english', NULL, 'Sentence Building', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(858, 84, 'class1', 'maths', NULL, 'Addition & Subtraction', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(859, 84, 'class1', 'evs', NULL, 'Food & Shelter', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(860, 84, 'class1', 'hindi', NULL, 'सरल शब्द', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:01', '2026-09-26 10:33:01'),
(861, 85, 'class1', 'english', NULL, 'Naming Words', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(862, 85, 'class1', 'maths', NULL, 'Place Value to 100', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(863, 85, 'class1', 'art', NULL, 'Lines & Shapes', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(864, 86, 'class1', 'english', NULL, 'Naming Words', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(865, 86, 'class1', 'english', NULL, 'Sentence Building', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(866, 86, 'class1', 'evs', NULL, 'Plants Around Us', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(867, 87, 'class2', 'english', NULL, 'Pronouns', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(868, 87, 'class2', 'english', NULL, 'Picture Composition', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(869, 87, 'class2', 'maths', NULL, 'Place Value to 1000', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(870, 87, 'class2', 'maths', NULL, 'Multiplication', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(871, 87, 'class2', 'science', NULL, 'Plants & Animals', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(872, 87, 'class2', 'science', NULL, 'Our Body', 'completed', 95, '2026-09-15 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(873, 87, 'class2', 'social', NULL, 'Neighbourhood', 'completed', 96, '2026-09-13 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(874, 87, 'class2', 'hindi', NULL, 'मात्राएँ', 'completed', 97, '2026-09-11 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(875, 87, 'class2', 'computer', NULL, 'Keyboard & Mouse', 'completed', 98, '2026-09-09 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(876, 87, 'class2', 'art', NULL, 'Colour Mixing', 'completed', 99, '2026-09-07 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(877, 88, 'class2', 'english', NULL, 'Pronouns', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(878, 88, 'class2', 'maths', NULL, 'Place Value to 1000', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(879, 88, 'class2', 'science', NULL, 'Plants & Animals', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(880, 88, 'class2', 'hindi', NULL, 'मात्राएँ', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(881, 88, 'class2', 'computer', NULL, 'Keyboard & Mouse', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(882, 89, 'class2', 'english', NULL, 'Pronouns', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(883, 89, 'class2', 'english', NULL, 'Picture Composition', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(884, 89, 'class2', 'maths', NULL, 'Multiplication', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(885, 89, 'class2', 'social', NULL, 'Neighbourhood', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(886, 89, 'class2', 'art', NULL, 'Colour Mixing', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(887, 90, 'class2', 'english', NULL, 'Pronouns', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(888, 90, 'class2', 'maths', NULL, 'Place Value to 1000', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(889, 90, 'class2', 'science', NULL, 'Our Body', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(893, 92, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(894, 92, 'class3', 'english', NULL, 'Reading Comprehension', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(895, 92, 'class3', 'maths', NULL, 'Fractions', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(896, 92, 'class3', 'maths', NULL, 'Division Basics', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(897, 92, 'class3', 'science', NULL, 'Living Things', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(898, 92, 'class3', 'science', NULL, 'Water Cycle', 'completed', 95, '2026-09-15 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(899, 92, 'class3', 'social', NULL, 'Maps & Globes', 'completed', 96, '2026-09-13 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(900, 92, 'class3', 'hindi', NULL, 'व्याकरण', 'completed', 97, '2026-09-11 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(901, 92, 'class3', 'computer', NULL, 'Paint & Basics', 'completed', 98, '2026-09-09 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(902, 92, 'class3', 'art', NULL, 'Origami & Crafts', 'completed', 99, '2026-09-07 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(903, 93, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(904, 93, 'class3', 'maths', NULL, 'Fractions', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(905, 93, 'class3', 'science', NULL, 'Living Things', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(906, 93, 'class3', 'science', NULL, 'Water Cycle', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(907, 93, 'class3', 'hindi', NULL, 'व्याकरण', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(908, 93, 'class3', 'computer', NULL, 'Paint & Basics', 'completed', 95, '2026-09-15 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(909, 94, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(910, 94, 'class3', 'maths', NULL, 'Division Basics', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(911, 94, 'class3', 'science', NULL, 'Living Things', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(912, 94, 'class3', 'social', NULL, 'Maps & Globes', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(913, 94, 'class3', 'art', NULL, 'Origami & Crafts', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(914, 95, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(915, 95, 'class3', 'maths', NULL, 'Fractions', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(916, 95, 'class3', 'science', NULL, 'Water Cycle', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(917, 96, 'class3', 'english', NULL, 'Parts of Speech', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(918, 96, 'class3', 'english', NULL, 'Reading Comprehension', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(919, 96, 'class3', 'science', NULL, 'Living Things', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(920, 97, 'class4', 'english', NULL, 'Tenses & Clauses', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(921, 97, 'class4', 'english', NULL, 'Essay Writing', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(922, 97, 'class4', 'maths', NULL, 'Decimals', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(923, 97, 'class4', 'maths', NULL, 'Geometry Basics', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(924, 97, 'class4', 'science', NULL, 'States of Matter', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(925, 97, 'class4', 'science', NULL, 'Solar System', 'completed', 95, '2026-09-15 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(926, 97, 'class4', 'social', NULL, 'Indian Heritage', 'completed', 96, '2026-09-13 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(927, 97, 'class4', 'hindi', NULL, 'मुहावरे', 'completed', 97, '2026-09-11 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(928, 97, 'class4', 'computer', NULL, 'Word Processor', 'completed', 98, '2026-09-09 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(929, 97, 'class4', 'art', NULL, 'Sketching & Shading', 'completed', 99, '2026-09-07 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(930, 98, 'class4', 'english', NULL, 'Tenses & Clauses', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(931, 98, 'class4', 'maths', NULL, 'Decimals', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(932, 98, 'class4', 'science', NULL, 'States of Matter', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(933, 98, 'class4', 'science', NULL, 'Solar System', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(934, 98, 'class4', 'social', NULL, 'Indian Heritage', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(935, 98, 'class4', 'computer', NULL, 'Word Processor', 'completed', 95, '2026-09-15 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(936, 99, 'class4', 'english', NULL, 'Tenses & Clauses', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(937, 99, 'class4', 'english', NULL, 'Essay Writing', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(938, 99, 'class4', 'maths', NULL, 'Geometry Basics', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(939, 99, 'class4', 'social', NULL, 'Our States', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(940, 99, 'class4', 'hindi', NULL, 'कविता पाठ', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(941, 100, 'class4', 'english', NULL, 'Tenses & Clauses', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(942, 100, 'class4', 'maths', NULL, 'Decimals', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(943, 100, 'class4', 'science', NULL, 'Solar System', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(944, 101, 'class4', 'english', NULL, 'Tenses & Clauses', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(945, 101, 'class4', 'science', NULL, 'States of Matter', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(946, 101, 'class4', 'social', NULL, 'Indian Heritage', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(947, 102, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(948, 102, 'class5', 'english', NULL, 'Story Composition', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(949, 102, 'class5', 'maths', NULL, 'Percentages', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(950, 102, 'class5', 'maths', NULL, 'Area & Perimeter', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(951, 102, 'class5', 'science', NULL, 'Human Anatomy', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(952, 102, 'class5', 'science', NULL, 'Forces & Energy', 'completed', 95, '2026-09-15 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(953, 102, 'class5', 'social', NULL, 'Freedom Struggle', 'completed', 96, '2026-09-13 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(954, 102, 'class5', 'social', NULL, 'Constitution', 'completed', 97, '2026-09-11 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(955, 102, 'class5', 'computer', NULL, 'Coding Concepts', 'completed', 98, '2026-09-09 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(956, 102, 'class5', 'art', NULL, 'Still Life Drawing', 'completed', 99, '2026-09-07 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(957, 103, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(958, 103, 'class5', 'maths', NULL, 'Percentages', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(959, 103, 'class5', 'science', NULL, 'Human Anatomy', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(960, 103, 'class5', 'science', NULL, 'Forces & Energy', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(961, 103, 'class5', 'social', NULL, 'Constitution', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(962, 103, 'class5', 'computer', NULL, 'Coding Concepts', 'completed', 95, '2026-09-15 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(963, 104, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(964, 104, 'class5', 'english', NULL, 'Story Composition', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(965, 104, 'class5', 'maths', NULL, 'Area & Perimeter', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(966, 104, 'class5', 'social', NULL, 'Freedom Struggle', 'completed', 93, '2026-09-19 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(967, 104, 'class5', 'hindi', NULL, 'निबंध लेखन', 'completed', 94, '2026-09-17 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(968, 105, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(969, 105, 'class5', 'maths', NULL, 'Percentages', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(970, 105, 'class5', 'science', NULL, 'Forces & Energy', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(971, 106, 'class5', 'english', NULL, 'Advanced Grammar', 'completed', 90, '2026-09-25 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(972, 106, 'class5', 'science', NULL, 'Human Anatomy', 'completed', 91, '2026-09-23 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(973, 106, 'class5', 'social', NULL, 'Freedom Struggle', 'completed', 92, '2026-09-21 16:03:00', '2026-09-26 10:33:02', '2026-09-26 10:33:02'),
(974, 114, 'class1', 'english', NULL, 'english All Topics Completed', 'completed', 100, '2026-10-31 16:15:33', '2026-10-31 08:19:49', '2026-10-31 10:45:33'),
(981, 114, 'class1', 'english', NULL, 'alphabet', 'completed', 100, '2026-10-31 13:50:13', '2026-10-31 08:20:13', '2026-10-31 08:20:13'),
(982, 114, 'class4', 'maths', NULL, 'factors', 'completed', 100, '2026-10-31 13:56:11', '2026-10-31 08:26:11', '2026-10-31 08:26:11'),
(983, 114, 'class4', 'maths', NULL, 'perimeter_area', 'completed', 100, '2026-10-31 13:56:30', '2026-10-31 08:26:30', '2026-10-31 08:26:30'),
(984, 114, 'class4', 'maths', NULL, 'addition', 'completed', 100, '2026-10-31 13:56:53', '2026-10-31 08:26:53', '2026-10-31 08:26:53'),
(985, 114, 'class4', 'maths', NULL, 'subtraction', 'completed', 100, '2026-10-31 13:56:54', '2026-10-31 08:26:54', '2026-10-31 08:26:54'),
(986, 114, 'class4', 'maths', NULL, 'multiplication', 'completed', 100, '2026-10-31 13:56:55', '2026-10-31 08:26:55', '2026-10-31 08:26:55'),
(987, 114, 'class4', 'maths', NULL, 'division', 'completed', 100, '2026-10-31 13:56:55', '2026-10-31 08:26:55', '2026-10-31 08:26:55'),
(988, 114, 'class4', 'maths', NULL, 'fractions', 'completed', 100, '2026-10-31 13:56:57', '2026-10-31 08:26:57', '2026-10-31 08:26:57'),
(989, 114, 'class1', 'maths', NULL, 'subtraction', 'completed', 100, '2026-10-31 14:17:55', '2026-10-31 08:47:55', '2026-10-31 08:47:55'),
(990, 114, 'class1', 'art', NULL, 'apple', 'completed', 100, '2026-10-31 15:11:21', '2026-10-31 09:41:21', '2026-10-31 09:41:21'),
(991, 114, 'class1', 'science', NULL, 'living', 'completed', 100, '2026-10-31 15:49:47', '2026-10-31 10:19:47', '2026-10-31 10:19:47'),
(992, 114, 'class1', 'science', NULL, 'sky', 'completed', 100, '2026-10-31 15:53:39', '2026-10-31 10:23:39', '2026-10-31 10:23:39'),
(993, 114, 'class1', 'english', NULL, 'words', 'completed', 100, '2026-10-31 15:58:40', '2026-10-31 10:28:40', '2026-10-31 10:28:40'),
(995, 114, 'class1', 'maths', NULL, 'counting', 'completed', 100, '2026-10-31 16:48:41', '2026-10-31 11:18:41', '2026-10-31 11:18:41'),
(996, 114, 'class1', 'social', NULL, 'family', 'completed', 100, '2026-10-31 16:54:13', '2026-10-31 11:24:13', '2026-10-31 11:24:13'),
(997, 114, 'class1', 'social', NULL, 'home_rooms', 'completed', 100, '2026-10-31 16:54:25', '2026-10-31 11:24:25', '2026-10-31 11:24:25'),
(998, 114, 'class1', 'art', NULL, 'drawing', 'completed', 100, '2026-10-31 17:00:12', '2026-10-31 11:30:12', '2026-10-31 11:30:12'),
(999, 114, 'class1', 'art', NULL, 'colors', 'completed', 100, '2026-10-31 17:00:20', '2026-10-31 11:30:20', '2026-10-31 11:30:20');

-- --------------------------------------------------------

--
-- Table structure for table `login_logs`
--

CREATE TABLE `login_logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `login_type` varchar(50) DEFAULT 'email',
  `platform` enum('web','app') DEFAULT 'web',
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `status` enum('success','failed') DEFAULT 'success',
  `failure_reason` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `login_logs`
--

INSERT INTO `login_logs` (`id`, `user_id`, `email`, `login_type`, `platform`, `ip_address`, `user_agent`, `status`, `failure_reason`, `created_at`) VALUES
(1, 58, 'test_1790239772113@kahaniland.com', 'email', 'web', NULL, NULL, 'success', NULL, '2026-09-24 08:49:32'),
(2, 1, 'admin@kahaniland.com', 'email', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36 Edg/153.0.0.0', 'success', NULL, '2026-09-24 08:55:35'),
(3, 57, 'kam@gmail.com', 'email', 'app', '::ffff:192.168.1.5', 'okhttp/4.9.2', 'success', NULL, '2026-09-24 10:01:47'),
(4, 1, 'admin@kahaniland.com', 'email', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36 Edg/153.0.0.0', 'success', NULL, '2026-09-25 06:10:46'),
(5, 1, 'admin@kahaniland.com', 'email', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 'success', NULL, '2026-09-28 06:35:54'),
(6, 1, 'admin@kahaniland.com', 'email', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 'success', NULL, '2026-09-28 08:03:32'),
(7, 1, 'admin@kahaniland.com', 'email', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 'success', NULL, '2026-09-28 08:31:53'),
(8, 1, 'admin@kahaniland.com', 'email', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 'success', NULL, '2026-09-28 11:16:03'),
(9, 107, 'test_runner_1790596795368@kahaniland.com', 'email', 'web', '::ffff:127.0.0.1', NULL, 'success', NULL, '2026-09-28 11:59:55'),
(10, 107, 'test_runner_1790596795368@kahaniland.com', 'email', 'web', '::ffff:127.0.0.1', NULL, 'failed', 'Invalid password', '2026-09-28 11:59:55'),
(11, 107, 'test_runner_1790596795368@kahaniland.com', 'email', 'web', '::ffff:127.0.0.1', NULL, 'success', NULL, '2026-09-28 11:59:55'),
(12, 108, 'test_runner_1790597632214@kahaniland.com', 'email', 'web', '::ffff:127.0.0.1', NULL, 'success', NULL, '2026-09-28 12:13:52'),
(13, 108, 'test_runner_1790597632214@kahaniland.com', 'email', 'web', '::ffff:127.0.0.1', NULL, 'failed', 'Invalid password', '2026-09-28 12:13:52'),
(14, 108, 'test_runner_1790597632214@kahaniland.com', 'email', 'web', '::ffff:127.0.0.1', NULL, 'success', NULL, '2026-09-28 12:13:52'),
(15, 1, 'admin@kahaniland.com', 'email', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 'success', NULL, '2026-09-29 05:14:32'),
(16, 1, 'admin@kahaniland.com', 'email', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 'success', NULL, '2026-09-29 06:37:07'),
(17, 33, 'kumarichandani@gmail.com', 'email', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 'success', NULL, '2026-09-29 07:46:09'),
(18, 1, 'admin@kahaniland.com', 'email', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 'success', NULL, '2026-09-29 07:48:08'),
(19, 57, 'kam@gmail.com', 'email', 'app', '::ffff:192.168.1.19', 'okhttp/4.9.2', 'success', NULL, '2026-09-29 09:28:22'),
(22, 1, 'admin@kahaniland.com', 'email', 'web', '127.0.0.1', NULL, 'success', NULL, '2026-10-30 06:38:58'),
(27, 1, 'admin@kahaniland.com', 'email', 'web', '127.0.0.1', NULL, 'success', NULL, '2026-10-30 06:39:30'),
(30, 113, 'chandani1@gmai.com', 'email', 'app', '192.168.1.19', 'okhttp/4.9.2', 'success', NULL, '2026-10-30 07:17:20'),
(31, 113, 'chandani1@gmai.com', 'email', 'app', '192.168.1.19', 'okhttp/4.9.2', 'success', NULL, '2026-10-30 07:18:09'),
(32, 113, 'chandani1@gmai.com', 'email', 'app', '192.168.1.19', 'okhttp/4.9.2', 'success', NULL, '2026-10-30 07:29:37'),
(33, 113, 'chandani1@gmai.com', 'email', 'app', '192.168.1.19', 'okhttp/4.9.2', 'success', NULL, '2026-10-30 07:47:10'),
(34, NULL, 'chandani1@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-30 07:55:03'),
(35, NULL, 'chandani1@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-30 07:56:01'),
(36, NULL, 'chandani1@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-30 07:56:04'),
(37, NULL, 'chandani1@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-30 07:56:04'),
(38, 113, 'chandani1@gmai.com', 'email', 'app', '192.168.1.19', 'okhttp/4.9.2', 'success', NULL, '2026-10-30 08:00:55'),
(39, 57, 'kam@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'success', NULL, '2026-10-30 08:06:19'),
(40, NULL, 'chandani1@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-30 09:18:41'),
(41, NULL, 'chandani1@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-30 09:19:19'),
(42, NULL, 'akritikumari22@iesuniversity.ac.in', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-30 09:30:21'),
(43, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'success', NULL, '2026-10-30 09:31:16'),
(44, NULL, 'chandani1@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-30 09:44:27'),
(45, NULL, 'chandani1@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-30 09:45:04'),
(46, NULL, 'chandani1@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-30 09:51:29'),
(47, NULL, 'chandani1@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-30 09:51:52'),
(48, 113, 'chandani1@gmai.com', 'email', 'app', '192.168.1.19', 'okhttp/4.9.2', 'success', NULL, '2026-10-30 09:52:22'),
(49, 113, 'chandani1@gmai.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'success', NULL, '2026-10-30 09:52:27'),
(50, 1, 'admin@kahaniland.com', 'email', 'web', '127.0.0.1', 'node', 'failed', 'Invalid password', '2026-10-30 10:26:19'),
(55, NULL, 'admin@kahanilnd.com', 'email', 'web', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36 Edg/156.0.0.0', 'failed', 'User not found', '2026-10-30 10:48:40'),
(56, 1, 'admin@kahaniland.com', 'email', 'web', '127.0.0.1', 'node', 'success', NULL, '2026-10-30 10:51:01'),
(57, 23, 'aarav.sharma@example.com', 'email', 'web', '127.0.0.1', 'node', 'success', NULL, '2026-10-30 10:52:25'),
(58, 117, 'mkmintukumari.0987@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'success', NULL, '2026-10-30 10:55:52'),
(59, 117, 'mkmintukumari.0987@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'success', NULL, '2026-10-30 10:56:16'),
(60, 1, 'admin@kahaniland.com', 'email', 'web', '127.0.0.1', 'node', 'success', NULL, '2026-10-30 11:02:05'),
(61, 23, 'aarav.sharma@example.com', 'email', 'web', '127.0.0.1', 'node', 'success', NULL, '2026-10-30 11:02:06'),
(64, 1, 'admin@kahaniland.com', 'email', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36 Edg/156.0.0.0', 'success', NULL, '2026-10-30 11:07:31'),
(65, 113, 'chandani1@gmail.com', 'email', 'app', '192.168.1.19', 'okhttp/4.9.2', 'success', NULL, '2026-10-30 11:19:09'),
(66, 117, 'mkmintukumari.0987@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'success', NULL, '2026-10-30 11:28:39'),
(67, NULL, 'akritikumari22@iesuniversity.ac.in', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-31 07:18:01'),
(68, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Incorrect password', '2026-10-31 07:19:05'),
(69, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Incorrect password', '2026-10-31 07:19:11'),
(70, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Incorrect password', '2026-10-31 07:19:22'),
(71, 117, 'mkmintukumari.0987@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'success', NULL, '2026-10-31 07:20:35'),
(72, 1, 'admin@kahaniland.com', 'email', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36 Edg/156.0.0.0', 'success', NULL, '2026-10-31 07:20:47'),
(73, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Incorrect password', '2026-10-31 07:22:43'),
(74, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Incorrect password', '2026-10-31 07:23:01'),
(75, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Incorrect password', '2026-10-31 07:29:39'),
(76, 114, 'akritikumariies76@gmail.com', 'email', 'app', NULL, 'okhttp/4.9.2', 'failed', 'Incorrect password', '2026-10-31 07:29:50'),
(77, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Incorrect password', '2026-10-31 07:29:58'),
(78, NULL, 'akritikumari22@iesuniversity.ac.in', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-31 07:30:12'),
(79, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Incorrect password', '2026-10-31 07:30:31'),
(80, NULL, 'akritikumari22@iesuniversity.ac.in', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-31 07:30:47'),
(81, NULL, 'akritikumari22@iesuniversity.ac.in', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-31 07:31:09'),
(82, NULL, 'akritikumari22@iesuniversity.ac.in', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-31 07:31:16'),
(83, NULL, 'akritikumari841425@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-31 07:31:37'),
(84, NULL, 'akritikumari841425@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-31 07:31:42'),
(85, NULL, 'akritikumari22@iesuniversity.ac.in', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Student account not found', '2026-10-31 07:32:33'),
(86, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'failed', 'Incorrect password', '2026-10-31 07:32:55'),
(87, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'success', NULL, '2026-10-31 07:33:03'),
(88, 114, 'akritikumariies76@gmail.com', 'email', 'app', NULL, 'okhttp/4.9.2', 'success', NULL, '2026-10-31 07:33:14'),
(89, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'success', NULL, '2026-10-31 07:33:28'),
(90, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'success', NULL, '2026-10-31 07:34:02'),
(91, 117, 'mkmintukumari.0987@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'success', NULL, '2026-10-31 07:40:27'),
(92, 117, 'mkmintukumari.0987@gmail.com', 'email', 'app', '192.168.1.3', 'okhttp/4.9.2', 'success', NULL, '2026-10-31 07:40:52'),
(93, 114, 'akritikumariies76@gmail.com', 'email', 'app', NULL, 'okhttp/4.9.2', 'success', NULL, '2026-10-31 08:07:27'),
(94, 114, 'akritikumariies76@gmail.com', 'email', 'app', '192.168.1.11', 'okhttp/4.9.2', 'success', NULL, '2026-10-31 08:07:33'),
(95, 1, 'admin@kahaniland.com', 'email', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 'success', NULL, '2026-12-10 07:46:39'),
(96, 1, 'admin@kahaniland.com', 'email', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 'success', NULL, '2026-12-10 08:11:29'),
(97, 1, 'admin@kahaniland.com', 'email', 'web', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 'success', NULL, '2026-12-10 09:46:42'),
(98, NULL, 'admin@kahanniland.com', 'email', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 'failed', 'User not found', '2026-12-10 09:47:31'),
(99, NULL, 'admin@kahanniland.com', 'email', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 'failed', 'User not found', '2026-12-10 09:47:35'),
(100, 1, 'admin@kahaniland.com', 'email', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 'success', NULL, '2026-12-10 09:47:41'),
(101, NULL, 'admin@kahainiland.com', 'email', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 'failed', 'User not found', '2026-12-10 10:42:40'),
(102, 1, 'admin@kahaniland.com', 'email', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 'success', NULL, '2026-12-10 10:42:53'),
(103, 1, 'admin@kahaniland.com', 'email', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 'success', NULL, '2026-12-11 07:42:50'),
(104, 113, 'chandani1@gmail.com', 'email', 'app', '192.168.1.19', 'okhttp/4.9.2', 'success', NULL, '2026-12-11 08:35:06');

-- --------------------------------------------------------

--
-- Table structure for table `newsletters`
--

CREATE TABLE `newsletters` (
  `id` int(11) NOT NULL,
  `email` varchar(150) NOT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `subscribed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `newsletters`
--

INSERT INTO `newsletters` (`id`, `email`, `status`, `subscribed_at`) VALUES
(1, 'ananya.roy@delhischools.edu', 'active', '2026-09-26 06:43:36'),
(2, 'kavita.patel@gmail.com', 'active', '2026-09-26 04:43:36'),
(3, 'rohan.mehta@creativekids.org', 'active', '2026-09-26 02:43:36'),
(4, 'parent.sunita@gmail.com', 'active', '2026-09-26 00:43:36'),
(5, 'storylover99@yahoo.com', 'active', '2026-09-25 22:43:36'),
(6, 'teacher.manish@school.org', 'active', '2026-09-25 06:43:36'),
(7, 'priya.sharma2026@gmail.com', 'active', '2026-09-25 02:43:36'),
(8, 'little.readers.club@gmail.com', 'active', '2026-09-24 08:43:36'),
(9, 'arjun.kapoor@outlook.com', 'active', '2026-09-23 20:43:36'),
(10, 'bhavna.singh@gmail.com', 'active', '2026-09-23 08:43:36'),
(11, 'neha.verma@gmail.com', 'active', '2026-09-22 08:43:36'),
(12, 'vikas.dubey@gmail.com', 'inactive', '2026-09-21 08:43:36'),
(13, 'shweta.tiwari@gmail.com', 'active', '2026-09-20 08:43:36'),
(14, 'tarun.khanna@gmail.com', 'active', '2026-09-18 20:43:36'),
(15, 'archana.m@gmail.com', 'inactive', '2026-09-16 08:43:36');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `category` varchar(50) DEFAULT 'general',
  `icon` varchar(50) DEFAULT 'notifications',
  `action_route` varchar(100) DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `category`, `icon`, `action_route`, `is_read`, `created_at`) VALUES
(1, NULL, 'Welcome to KahaniLand! 🌸', 'Explore magical moral stories, animated classes, and fun learning mini-games!', 'general', 'sparkles', 'Home', 0, '2026-12-10 07:38:40'),
(2, NULL, 'Daily Learning Streak Active! 🔥', 'Keep reading and playing quizzes daily to earn shiny gold stars & gems!', 'reward', 'flame', 'Rewards', 0, '2026-12-10 07:38:40'),
(3, NULL, 'New Nursery & Class 1 Lessons Added 📚', 'Check out the new alphabet, phonics, and number games in your classroom.', 'general', 'book', 'MyClasses', 0, '2026-12-10 07:38:40');

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

CREATE TABLE `payments` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `subscription_id` int(11) DEFAULT NULL,
  `order_id` varchar(100) DEFAULT NULL,
  `payment_id` varchar(100) DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL,
  `currency` varchar(10) DEFAULT 'INR',
  `payment_method` varchar(50) DEFAULT NULL,
  `status` enum('pending','successful','failed','refunded') DEFAULT 'pending',
  `payment_details` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`payment_details`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `class_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `payments`
--

INSERT INTO `payments` (`id`, `user_id`, `subscription_id`, `order_id`, `payment_id`, `amount`, `currency`, `payment_method`, `status`, `payment_details`, `created_at`, `updated_at`, `class_id`) VALUES
(1, 107, 51, 'ORD_1790596795883_590', 'PAY_1790596795883_3692', 199.00, 'INR', 'UPI', 'successful', '{\"upi_id\":\"tester@upi\",\"mock_trans_id\":\"TXN_1790596795875\"}', '2026-09-28 11:59:55', '2026-09-28 11:59:55', 5),
(2, 107, 52, 'ORD_1790596795961_8811', 'PAY_1790596795961_7626', 99.00, 'INR', 'Card', 'successful', '{\"card_last4\":\"4242\"}', '2026-09-28 11:59:55', '2026-09-28 11:59:55', 7),
(3, 108, 53, 'ORD_1790597632693_4036', 'PAY_1790597632693_7921', 199.00, 'INR', 'UPI', 'successful', '{\"upi_id\":\"tester@upi\",\"mock_trans_id\":\"TXN_1790597632684\"}', '2026-09-28 12:13:52', '2026-09-28 12:13:52', 5),
(4, 108, 54, 'ORD_1790597632759_5887', 'PAY_1790597632759_8749', 99.00, 'INR', 'Card', 'successful', '{\"card_last4\":\"4242\"}', '2026-09-28 12:13:52', '2026-09-28 12:13:52', 7),
(5, 57, 55, 'ORD_1790670211469_6412', 'PAY_1790670211470_2809', 199.00, 'INR', 'UPI', 'successful', '{\"app_client\":\"mobile_kahaniland\",\"channel\":\"UPI\"}', '2026-09-29 08:23:31', '2026-09-29 08:23:31', 1),
(6, 57, 56, 'ORD_1790670217010_2651', 'PAY_1790670217010_6216', 199.00, 'INR', 'CARD', 'successful', '{\"app_client\":\"mobile_kahaniland\",\"channel\":\"CARD\"}', '2026-09-29 08:23:37', '2026-09-29 08:23:37', 1),
(7, 57, 57, 'ORD_1790670885860_5164', 'PAY_1790670885861_749', 199.00, 'INR', 'UPI', 'successful', '{\"app_client\":\"mobile_kahaniland\",\"channel\":\"UPI\"}', '2026-09-29 08:34:45', '2026-09-29 08:34:45', 2),
(8, 117, 58, 'ORD_1793432148221_8922', 'PAY_1793432148222_4777', 199.00, 'INR', 'UPI', 'successful', '{\"app_client\":\"mobile_kahaniland\",\"channel\":\"UPI\"}', '2026-10-31 07:35:48', '2026-10-31 07:35:48', 4),
(9, 117, 59, 'ORD_1793432214697_8454', 'PAY_1793432214701_2503', 199.00, 'INR', 'NETBANKING', 'successful', '{\"app_client\":\"mobile_kahaniland\",\"channel\":\"NETBANKING\"}', '2026-10-31 07:36:54', '2026-10-31 07:36:54', 5),
(10, 117, 60, 'ORD_1793433000377_4389', 'PAY_1793433000379_7243', 199.00, 'INR', 'NETBANKING', 'successful', '{\"app_client\":\"mobile_kahaniland\",\"channel\":\"NETBANKING\"}', '2026-10-31 07:50:00', '2026-10-31 07:50:00', 1);

-- --------------------------------------------------------

--
-- Table structure for table `quiz_progress`
--

CREATE TABLE `quiz_progress` (
  `id` int(11) NOT NULL,
  `app_user_id` int(11) NOT NULL,
  `class_key` varchar(50) NOT NULL,
  `subject_key` varchar(50) NOT NULL,
  `score` int(11) DEFAULT 0,
  `total_questions` int(11) DEFAULT 0,
  `percentage` decimal(5,2) DEFAULT 0.00,
  `completed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `quiz_questions`
--

CREATE TABLE `quiz_questions` (
  `id` int(11) NOT NULL,
  `class_key` varchar(50) DEFAULT 'nursery',
  `subject_key` varchar(50) DEFAULT 'quiz',
  `level` varchar(20) DEFAULT '1',
  `question` text NOT NULL,
  `option_a` varchar(255) DEFAULT NULL,
  `option_b` varchar(255) DEFAULT NULL,
  `option_c` varchar(255) DEFAULT NULL,
  `option_d` varchar(255) DEFAULT NULL,
  `correct_option` int(11) DEFAULT 1,
  `emoji` varchar(50) DEFAULT NULL,
  `hint` varchar(500) DEFAULT NULL,
  `sort_order` int(11) DEFAULT 0,
  `options` longtext DEFAULT NULL,
  `correct_answer` int(11) DEFAULT 0,
  `explanation` text DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `quiz_questions`
--

INSERT INTO `quiz_questions` (`id`, `class_key`, `subject_key`, `level`, `question`, `option_a`, `option_b`, `option_c`, `option_d`, `correct_option`, `emoji`, `hint`, `sort_order`, `options`, `correct_answer`, `explanation`, `is_active`, `created_at`, `updated_at`) VALUES
(0, 'class1', 'english', '1', 'Which letter comes after A?', NULL, NULL, NULL, NULL, 1, NULL, NULL, 0, '[\"B\",\"C\",\"D\",\"E\"]', 0, 'B comes right after A.', 1, '2026-09-25 06:48:54', '2026-09-25 06:48:54'),
(0, 'class1', 'english', '1', 'What is the first letter of \"Cat\"?', NULL, NULL, NULL, NULL, 1, NULL, NULL, 0, '[\"C\",\"K\",\"S\",\"T\"]', 0, 'Cat starts with C.', 1, '2026-09-25 06:48:54', '2026-09-25 06:48:54'),
(0, 'class1', 'english', '1', 'Choose the vowel: __pple', NULL, NULL, NULL, NULL, 1, NULL, NULL, 0, '[\"a\",\"b\",\"p\",\"l\"]', 0, 'Apple starts with the vowel a.', 1, '2026-09-25 06:48:54', '2026-09-25 06:48:54'),
(0, 'class1', 'maths', '1', '2 + 3 = ?', NULL, NULL, NULL, NULL, 1, NULL, NULL, 0, '[\"5\",\"6\",\"4\",\"3\"]', 0, '2 plus 3 equals 5.', 1, '2026-09-25 06:48:54', '2026-09-25 06:48:54'),
(0, 'class1', 'maths', '1', 'Which number is bigger?', NULL, NULL, NULL, NULL, 1, NULL, NULL, 0, '[\"7\",\"5\",\"3\",\"2\"]', 0, '7 is the largest number.', 1, '2026-09-25 06:48:54', '2026-09-25 06:48:54'),
(0, 'nursery', 'quiz', '1', 'What color is an Apple?', NULL, NULL, NULL, NULL, 1, NULL, NULL, 0, '[\"Red\",\"Blue\",\"Black\",\"Purple\"]', 0, 'Apples are red!', 1, '2026-09-25 06:48:54', '2026-09-25 06:48:54'),
(0, 'nursery', 'quiz', '1', 'How many legs does a dog have?', NULL, NULL, NULL, NULL, 1, NULL, NULL, 0, '[\"4\",\"2\",\"6\",\"8\"]', 0, 'Dogs have 4 legs.', 1, '2026-09-25 06:48:54', '2026-09-25 06:48:54'),
(0, 'ukg', 'math', '1', '10 - 4 = ?', NULL, NULL, NULL, NULL, 1, NULL, NULL, 0, '[\"6\",\"5\",\"7\",\"8\"]', 0, '10 minus 4 equals 6.', 1, '2026-09-25 06:48:54', '2026-09-25 06:48:54');

-- --------------------------------------------------------

--
-- Table structure for table `settings`
--

CREATE TABLE `settings` (
  `id` int(11) NOT NULL,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `stories`
--

CREATE TABLE `stories` (
  `id` int(11) NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `author_id` int(11) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `banner_image` varchar(255) DEFAULT NULL,
  `age_group` varchar(50) DEFAULT NULL,
  `read_time` varchar(30) DEFAULT NULL,
  `language` varchar(50) DEFAULT 'English',
  `description` text DEFAULT NULL,
  `story` longtext NOT NULL,
  `views` int(11) DEFAULT 0,
  `likes` int(11) DEFAULT 0,
  `featured` tinyint(1) DEFAULT 0,
  `status` enum('published','draft') DEFAULT 'published',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `story_key` varchar(100) DEFAULT NULL,
  `emoji` varchar(20) DEFAULT NULL,
  `color` varchar(20) DEFAULT NULL,
  `gradient_start` varchar(20) DEFAULT NULL,
  `gradient_middle` varchar(20) DEFAULT NULL,
  `gradient_end` varchar(20) DEFAULT NULL,
  `content` longtext DEFAULT NULL,
  `moral` text DEFAULT NULL,
  `setting` varchar(255) DEFAULT NULL,
  `sort_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `class_id` int(11) DEFAULT NULL,
  `audio_url` varchar(500) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `stories`
--

INSERT INTO `stories` (`id`, `category_id`, `author_id`, `title`, `slug`, `image`, `image_url`, `banner_image`, `age_group`, `read_time`, `language`, `description`, `story`, `views`, `likes`, `featured`, `status`, `created_at`, `updated_at`, `story_key`, `emoji`, `color`, `gradient_start`, `gradient_middle`, `gradient_end`, `content`, `moral`, `setting`, `sort_order`, `is_active`, `class_id`, `audio_url`) VALUES
(1, 7, NULL, 'The Lion and Mouse', NULL, '/uploads/stories/story-1.avif', '/uploads/stories/story-1.avif', '/uploads/stories/default-banner.avif', '5-7', '6', 'English', 'One sunny afternoon, a mighty lion meets a tiny mouse in the jungle. At first, the lion thinks the little mouse could never help someone as strong as him. But when the lion falls into danger, the smallest friend proves that kindness is never wasted. This heartwarming story teaches children that everyone, no matter how big or small, has something valuable to offer.', 'Long ago, in a beautiful jungle filled with tall trees, colorful flowers, sparkling rivers, and cheerful birds, there lived a mighty lion named Leo. He was the strongest animal in the forest. His loud roar could be heard from miles away, and all the animals respected him.\r\n\r\nAlthough Leo was powerful, he was also kind to the animals who lived peacefully in the jungle.\r\n\r\nOne warm afternoon, after hunting for food, Leo walked to his favorite shady tree.\r\n\r\n\"This is a perfect place for a nap,\" he said with a yawn.\r\n\r\nSoon, he fell into a deep sleep.\r\n\r\nNot far away lived a tiny mouse named Milo. Milo was cheerful, curious, and loved exploring every corner of the forest.\r\n\r\nAs he searched for berries, he noticed the sleeping lion.\r\n\r\n\"I\'ve never seen a lion this close before,\" whispered Milo.\r\n\r\nHe carefully walked around Leo.\r\n\r\nThe lion\'s thick golden mane looked soft like fluffy grass.\r\n\r\n\"I wonder what it feels like,\" thought the little mouse.\r\n\r\nWithout thinking, Milo climbed onto the lion\'s back.\r\n\r\nHe ran across Leo\'s tail, jumped over his paws, and played happily.\r\n\r\nSuddenly—\r\n\r\n\"ROAAARRR!\"\r\n\r\nLeo woke up with a loud roar.\r\n\r\nBefore Milo could escape, the lion gently caught him with one huge paw.\r\n\r\nThe tiny mouse trembled with fear.\r\n\r\n\"P-Please don\'t eat me,\" Milo cried.\r\n\r\n\"I didn\'t mean to wake you.\"\r\n\r\nLeo looked down at the frightened little mouse.\r\n\r\n\"You disturbed my peaceful sleep,\" he said.\r\n\r\n\"What should I do with you?\"\r\n\r\nMilo folded his tiny paws.\r\n\r\n\"I\'m very sorry.\"\r\n\r\n\"If you let me go, maybe one day I can help you.\"\r\n\r\nThe lion laughed loudly.\r\n\r\n\"You?\"\r\n\r\n\"A tiny mouse helping the King of the Jungle?\"\r\n\r\nAll the nearby monkeys giggled.\r\n\r\nThe parrots laughed.\r\n\r\nEven the rabbits smiled.\r\n\r\nBut Leo wasn\'t cruel.\r\n\r\nHe looked into Milo\'s frightened eyes and said,\r\n\r\n\"You seem kind.\"\r\n\r\n\"I will forgive you.\"\r\n\r\nHe lifted his paw and let the mouse run free.\r\n\r\n\"Thank you!\" Milo shouted happily.\r\n\r\n\"I\'ll never forget your kindness.\"\r\n\r\nSeveral weeks passed.\r\n\r\nOne morning, hunters entered the forest.\r\n\r\nThey carefully placed a large rope net near the river where the animals often came to drink water.\r\n\r\nThey hid quietly behind the bushes.\r\n\r\nLater that afternoon, Leo walked toward the river.\r\n\r\nAs he stepped forward—\r\n\r\nWHOOSH!\r\n\r\nThe heavy net flew into the air and trapped him.\r\n\r\nThe thick ropes wrapped tightly around his body.\r\n\r\nLeo struggled with all his strength.\r\n\r\nHe pulled.\r\n\r\nHe pushed.\r\n\r\nHe roared as loudly as he could.\r\n\r\nBut the ropes were too strong.\r\n\r\nThe more he struggled, the tighter they became.\r\n\r\nHis mighty roar echoed across the jungle.\r\n\r\nEvery animal heard it.\r\n\r\nThe deer became frightened.\r\n\r\nThe monkeys climbed higher into the trees.\r\n\r\nThe birds flew away.\r\n\r\nFar away, Milo also heard the roar.\r\n\r\n\"That sounds like Leo!\"\r\n\r\n\"He must be in trouble.\"\r\n\r\nWithout wasting a second, the little mouse raced toward the sound.\r\n\r\nSoon he found the lion trapped inside the huge net.\r\n\r\n\"Don\'t worry, Leo!\" shouted Milo.\r\n\r\n\"I\'m here.\"\r\n\r\nThe lion looked surprised.\r\n\r\n\"Milo?\"\r\n\r\n\"You came.\"\r\n\r\n\"Of course,\" smiled the mouse.\r\n\r\n\"You once helped me.\"\r\n\r\n\"Now it\'s my turn.\"\r\n\r\nMilo began chewing the thick ropes with his sharp little teeth.\r\n\r\nNibble...\r\n\r\nNibble...\r\n\r\nNibble...\r\n\r\nThe ropes slowly became weaker.\r\n\r\nSeeing this, several squirrels joined in by pulling loose strands.\r\n\r\nThe beavers chewed the wooden stakes holding the trap.\r\n\r\nMonkeys untied the knots hanging from the branches.\r\n\r\nEven tiny birds pecked at the ropes.\r\n\r\nEveryone worked together.\r\n\r\nFinally—\r\n\r\nSNAP!\r\n\r\nThe last rope broke.\r\n\r\nThe heavy net fell to the ground.\r\n\r\nLeo was free!\r\n\r\nThe lion stretched his legs and took a deep breath.\r\n\r\n\"You saved my life,\" he said gratefully.\r\n\r\n\"I never believed someone so small could help someone as big as me.\"\r\n\r\nMilo smiled.\r\n\r\n\"My size doesn\'t matter.\"\r\n\r\n\"My heart does.\"\r\n\r\nThe lion nodded.\r\n\r\n\"You are right.\"\r\n\r\n\"Today you taught me an important lesson.\"\r\n\r\nFrom that day onward, Leo and Milo became the best of friends.\r\n\r\nWhenever the lion walked through the forest, the little mouse proudly walked beside him.\r\n\r\nThe other animals smiled whenever they saw them together.\r\n\r\nThe monkeys stopped laughing.\r\n\r\nThe parrots admired Milo\'s courage.\r\n\r\nThe young animals often asked,\r\n\r\n\"How did such different friends become so close?\"\r\n\r\nLeo would always answer,\r\n\r\n\"Because kindness creates the strongest friendships.\"\r\n\r\nYears later, the story of the lion and the mouse was told to every young animal in the jungle.\r\n\r\nChildren who visited the forest loved hearing how a tiny mouse saved the mighty King of the Jungle.\r\n\r\nThe story reminded everyone that no act of kindness is ever too small.\r\n\r\nEven the smallest friend can make the biggest difference.\r\n\r\n🌟 Moral of the Story\r\n\r\nKindness is never wasted. Even the smallest friend can make the biggest difference.', 0, 0, 0, 'published', '2026-07-24 18:42:29', '2026-09-28 11:52:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, 5, NULL),
(2, 7, NULL, 'The Clever Rabbit', NULL, '/uploads/stories/story-2.avif', '/uploads/stories/story-2.avif', '/uploads/stories/default-banner.avif', '9-12', '5', 'English', 'In a peaceful jungle, all the animals live in fear of a fierce lion who hunts every day. When it is a clever little rabbit\'s turn to face the lion, he uses his intelligence instead of strength to save not only himself but the entire forest. This exciting story teaches children that wisdom, courage, and quick thinking are often more powerful than physical strength.', 'Long ago, there was a beautiful jungle filled with tall green trees, sparkling rivers, colorful flowers, and happy animals. Deer played in the fields, monkeys swung from tree to tree, parrots sang cheerful songs, and rabbits hopped through the soft grass.\r\n\r\nBut the peaceful jungle had one big problem.\r\n\r\nA huge lion named Leo lived there.\r\n\r\nLeo was very strong and proud.\r\n\r\nEvery day he hunted many animals, even when he was not hungry. The animals became frightened and no longer felt safe in their own home.\r\n\r\nOne evening, all the animals gathered beneath the oldest banyan tree.\r\n\r\nThe wise elephant spoke first.\r\n\r\n\"If we do nothing, our jungle will never be peaceful.\"\r\n\r\nThe clever fox had an idea.\r\n\r\n\"What if one animal visits the lion each day? Then he won\'t hunt everyone.\"\r\n\r\nAlthough the plan was difficult, the animals agreed because it would save many lives.\r\n\r\nThe lion accepted the plan.\r\n\r\n\"Very well,\" he roared.\r\n\r\n\"But if no animal comes, I will hunt all of you.\"\r\n\r\nFor many days, one animal visited the lion every morning.\r\n\r\nFinally, one day it was the turn of a tiny rabbit named Ruby.\r\n\r\nRuby was the smallest rabbit in the jungle, but she was also the smartest.\r\n\r\nAs she walked toward the lion\'s cave, she thought carefully.\r\n\r\n\"There must be a better way.\"\r\n\r\nInstead of rushing, Ruby walked very slowly.\r\n\r\nShe stopped beside a river to think.\r\n\r\nSuddenly, she noticed an old stone well.\r\n\r\nShe looked inside.\r\n\r\nThe clear water reflected her face like a mirror.\r\n\r\nAn idea came into her mind.\r\n\r\nShe smiled.\r\n\r\n\"This might work.\"\r\n\r\nBy the time Ruby reached the lion\'s cave, the sun was already high in the sky.\r\n\r\nThe hungry lion roared angrily.\r\n\r\n\"Why are you so late?\"\r\n\r\n\"And why are you the only rabbit?\"\r\n\r\nRuby bowed politely.\r\n\r\n\"I\'m very sorry, Your Majesty.\"\r\n\r\n\"I was coming with another rabbit.\"\r\n\r\n\"But another lion stopped us.\"\r\n\r\nThe lion jumped to his feet.\r\n\r\n\"Another lion?\"\r\n\r\n\"Who dares enter my jungle?\"\r\n\r\nRuby nodded.\r\n\r\n\"He said he is the real King of the Jungle.\"\r\n\r\n\"He even laughed at you.\"\r\n\r\nLeo became furious.\r\n\r\n\"No one is stronger than me!\"\r\n\r\n\"Take me to him immediately!\"\r\n\r\nRuby quietly led the lion through the forest.\r\n\r\nMany animals secretly followed them, wondering what would happen.\r\n\r\nSoon they reached the old stone well.\r\n\r\nRuby pointed inside.\r\n\r\n\"He is hiding there.\"\r\n\r\nThe lion looked into the water.\r\n\r\nHe saw his own reflection.\r\n\r\nThinking another lion was staring back at him, he roared loudly.\r\n\r\nThe reflection roared back.\r\n\r\n\"This means war!\" shouted Leo.\r\n\r\nWithout thinking, the angry lion jumped into the well to fight.\r\n\r\nSplash!\r\n\r\nThe water was deep.\r\n\r\nThe lion struggled to climb out but the slippery walls were too smooth.\r\n\r\nHe finally realized he had been tricked.\r\n\r\nMeanwhile, Ruby quickly ran back to the forest.\r\n\r\n\"The lion can never harm us again!\" she shouted.\r\n\r\nThe animals cheered with excitement.\r\n\r\nThe monkeys danced from tree to tree.\r\n\r\nThe birds filled the sky with joyful songs.\r\n\r\nThe deer ran happily across the fields.\r\n\r\nEven the shy turtles smiled.\r\n\r\nThe wise owl gathered everyone beneath the banyan tree.\r\n\r\n\"Today we have learned a valuable lesson.\"\r\n\r\nHe looked proudly at Ruby.\r\n\r\n\"The smallest animal saved the biggest forest.\"\r\n\r\nThe elephant placed a beautiful flower crown on Ruby\'s head.\r\n\r\n\"You are our hero,\" he said.\r\n\r\nRuby smiled gently.\r\n\r\n\"I didn\'t win because I was stronger.\"\r\n\r\n\"I won because I stayed calm and used my mind.\"\r\n\r\nFrom that day onward, the jungle became peaceful once again.\r\n\r\nThe animals worked together to protect one another.\r\n\r\nEvery year they celebrated Clever Rabbit Day, reminding every young animal that wisdom is one of the greatest strengths anyone can have.\r\n\r\nChildren who visited the jungle loved hearing the story of the tiny rabbit who defeated the mighty lion without using force.\r\n\r\nAnd whenever someone faced a difficult problem, they remembered Ruby\'s words:\r\n\r\n\"Think before you act, and every problem has a solution.\"\r\n\r\nThe story of the Clever Rabbit was passed from generation to generation, inspiring children to believe in their intelligence, courage, and creativity.\r\n\r\n🌟 Moral of the Story\r\n\r\nWisdom is stronger than strength. Quick thinking and intelligence can solve even the biggest problems.', 0, 0, 0, 'published', '2026-07-24 18:42:29', '2026-09-28 11:52:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, 7, NULL),
(3, 1, NULL, 'Magic Forest Adventure', NULL, '/uploads/stories/story-3.avif', '/uploads/stories/story-3.avif', '/uploads/stories/default-banner.avif', '7-9', '6', 'English', 'Join Lily on an unforgettable journey through the magical forest, where glowing flowers, talking animals, sparkling rivers, and friendly fairies bring every corner to life. As Lily helps those in need and solves exciting challenges, she discovers that kindness, courage, and believing in yourself are the greatest magical powers of all.', 'Once upon a time, there was a little girl named Lily who lived in a peaceful village surrounded by green hills and beautiful gardens. She loved reading fairy tales and dreamed of exploring magical places filled with wonder.\r\n\r\nJust beyond her village stood the famous Magic Forest. People believed it was home to talking animals, glowing flowers, magical fairies, and ancient trees that whispered secrets to the wind.\r\n\r\nMany villagers were afraid to enter the forest, but Lily was curious.\r\n\r\nOne bright morning, she packed a small backpack with sandwiches, fruit, a water bottle, and her favorite storybook.\r\n\r\n\"I\'m going on an adventure!\" she told her parents.\r\n\r\nHer mother smiled.\r\n\r\n\"Remember, always be kind to everyone you meet.\"\r\n\r\nLily happily nodded and walked toward the forest.\r\n\r\nAs soon as she stepped inside, something amazing happened.\r\n\r\nTiny butterflies with glowing wings flew around her.\r\n\r\nThe flowers sparkled like tiny stars.\r\n\r\nThe trees gently swayed as if welcoming her.\r\n\r\nSuddenly, a cheerful squirrel jumped onto a tree branch.\r\n\r\n\"Welcome to the Magic Forest!\" he said.\r\n\r\nLily looked around in surprise.\r\n\r\n\"You can talk?\"\r\n\r\nThe squirrel laughed.\r\n\r\n\"Of course! Everything in the Magic Forest is a little magical.\"\r\n\r\nLily smiled and continued walking.\r\n\r\nSoon she reached a sparkling stream.\r\n\r\nA family of ducks stood sadly on one side because a fallen log blocked the water.\r\n\r\nWithout hesitation, Lily carefully moved the smaller branches while a friendly beaver pushed the larger log away.\r\n\r\nThe ducks happily swam across.\r\n\r\n\"Thank you!\" they quacked.\r\n\r\nAs Lily walked farther, she heard a soft cry.\r\n\r\nA baby deer had become tangled in thick vines.\r\n\r\nLily gently untied the vines and helped the little deer stand up.\r\n\r\nIts mother thanked her with a gentle bow.\r\n\r\n\"You have a kind heart.\"\r\n\r\nThe forest seemed even brighter than before.\r\n\r\nSoon, Lily arrived at a field filled with glowing flowers in every color imaginable.\r\n\r\nIn the center stood a wise old owl.\r\n\r\n\"I have been waiting for you,\" the owl said.\r\n\r\n\"To continue your journey, you must complete three magical challenges.\"\r\n\r\nLily smiled confidently.\r\n\r\n\"I\'ll do my best.\"\r\n\r\nThe First Challenge\r\n\r\nThe owl led Lily to a garden where hundreds of butterflies were trapped inside sticky spider webs.\r\n\r\nLily carefully freed each butterfly one by one.\r\n\r\nAs they flew away, the butterflies surrounded her in a beautiful rainbow of colors.\r\n\r\n\"You passed the first challenge,\" the owl said.\r\n\r\nThe Second Challenge\r\n\r\nNext, Lily came to a deep river where several frightened rabbits could not cross.\r\n\r\nWorking together with a family of beavers, Lily helped build a strong wooden bridge.\r\n\r\nThe rabbits safely crossed to the other side.\r\n\r\n\"Thank you, Lily!\" they cheered.\r\n\r\nThe owl smiled proudly.\r\n\r\n\"Kindness is powerful.\"\r\n\r\nThe Third Challenge\r\n\r\nFinally, Lily entered a peaceful clearing where a tiny fairy sat crying.\r\n\r\n\"My magic crystal has disappeared,\" the fairy whispered.\r\n\r\nWithout giving up, Lily searched carefully beneath flowers, inside bushes, and beside the sparkling river.\r\n\r\nSoon she noticed something shining beneath a large mushroom.\r\n\r\n\"There it is!\" she exclaimed.\r\n\r\nThe fairy hugged Lily with joy.\r\n\r\n\"You never stopped believing.\"\r\n\r\nAt that moment, the entire forest began glowing.\r\n\r\nGolden light filled the trees.\r\n\r\nFlowers opened together.\r\n\r\nBirds sang beautiful songs.\r\n\r\nThe Fairy Queen appeared in a shower of sparkling light.\r\n\r\n\"You have completed every challenge,\" she said warmly.\r\n\r\n\"You helped others without expecting a reward.\"\r\n\r\nShe handed Lily a beautiful crystal shaped like a shining leaf.\r\n\r\n\"This is the Crystal of Kindness.\"\r\n\r\n\"It will always remind you that the greatest magic comes from a caring heart.\"\r\n\r\nAs the sun began to set, the Fairy Queen guided Lily back to the edge of the forest.\r\n\r\nBefore leaving, all the forest animals gathered to say goodbye.\r\n\r\nThe rabbits waved.\r\n\r\nThe squirrels danced.\r\n\r\nThe birds sang cheerful songs.\r\n\r\nEven the butterflies circled around Lily one last time.\r\n\r\nWhen Lily returned home, she excitedly shared her adventure with her family and friends.\r\n\r\nAlthough some people thought it sounded like a fairy tale, Lily smiled whenever she looked at her glowing crystal.\r\n\r\nShe knew the Magic Forest was real.\r\n\r\nFrom that day on, Lily continued helping everyone she met.\r\n\r\nWhenever someone asked her where true magic could be found, she always smiled and replied,\r\n\r\n\"Magic isn\'t hidden in castles or treasure chests.\"\r\n\r\n\"It lives inside every kind heart.\"\r\n\r\nYears later, children from nearby villages visited the forest hoping to experience its wonders.\r\n\r\nMany discovered glowing flowers, friendly animals, and sparkling rivers.\r\n\r\nBut only those who showed kindness, courage, and compassion could truly unlock the magic hidden deep within the forest.\r\n\r\nAnd so, the Magic Forest remained a place of wonder, reminding every visitor that the greatest adventure begins with a kind heart and a brave spirit.\r\n\r\n🌟 Moral of the Story\r\n\r\nKindness, courage, and helping others are the greatest forms of magic. Believe in yourself, and every adventure becomes extraordinary.', 0, 0, 0, 'published', '2026-07-24 18:42:29', '2026-09-28 11:52:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, 6, NULL),
(4, 3, NULL, 'Friendship Forever', NULL, '/uploads/stories/story-4.avif', '/uploads/stories/story-4.avif', '/uploads/stories/default-banner.avif', '5-7', '5', 'English', 'Rohan and Aman are two best friends who love exploring, learning, and helping others together. During an exciting adventure in the forest, they face unexpected challenges that test their courage, trust, and loyalty. Through teamwork and kindness, they discover that true friendship means never leaving a friend behind, no matter how difficult the situation becomes.', 'In a peaceful village surrounded by green hills and beautiful gardens lived two best friends named Rohan and Aman. They had known each other since they were little children.\r\n\r\nEvery morning they walked to school together. They shared their lunch, helped each other with homework, and spent every evening playing near the river.\r\n\r\nEveryone in the village admired their friendship.\r\n\r\nOne sunny Saturday morning, the boys decided to visit the nearby forest.\r\n\r\nTheir parents reminded them,\r\n\r\n\"Stay together and don\'t wander too far.\"\r\n\r\n\"We promise!\" the boys replied with cheerful smiles.\r\n\r\nThey packed a small basket with sandwiches, fruit, and a bottle of water before starting their adventure.\r\n\r\nAs they entered the forest, birds sang happily from the trees.\r\n\r\nBright butterflies fluttered among colorful flowers.\r\n\r\nFriendly rabbits hopped across the grassy paths.\r\n\r\nEverything looked magical.\r\n\r\nWhile walking, they noticed a tiny squirrel crying beside a tree.\r\n\r\n\"My family can\'t reach our food,\" the squirrel said sadly.\r\n\r\nA heavy branch had fallen and blocked the entrance to its home.\r\n\r\nWithout wasting any time, Rohan and Aman worked together to move the branch.\r\n\r\nSoon the squirrel\'s family came out happily.\r\n\r\n\"Thank you for helping us,\" they said.\r\n\r\nThe boys smiled and continued their journey.\r\n\r\nAfter walking deeper into the forest, they reached a sparkling stream.\r\n\r\nThe water was too wide to jump across.\r\n\r\nAman found several strong wooden logs while Rohan collected large stones.\r\n\r\nTogether they built a small bridge.\r\n\r\n\"Teamwork makes everything easier,\" laughed Aman.\r\n\r\nCrossing safely, they continued exploring.\r\n\r\nSoon they heard a frightened cry.\r\n\r\nA little deer had become trapped in thorny bushes.\r\n\r\nRohan carefully held the branches apart while Aman gently helped the deer step free.\r\n\r\nThe grateful deer thanked them before running happily back to its family.\r\n\r\nAs the afternoon passed, dark clouds suddenly covered the sky.\r\n\r\nStrong winds began blowing through the trees.\r\n\r\nRain started falling heavily.\r\n\r\n\"We should head home,\" said Rohan.\r\n\r\nThe boys hurried along the forest path, but the heavy rain made it difficult to see.\r\n\r\nSuddenly, Aman slipped on a muddy rock and twisted his ankle.\r\n\r\n\"I can\'t walk,\" he said sadly.\r\n\r\nRohan looked around.\r\n\r\nThe easiest choice would have been to run home alone for safety.\r\n\r\nBut he remembered something his grandfather always said.\r\n\r\n\"A true friend never leaves another friend behind.\"\r\n\r\nWithout hesitation, Rohan helped Aman stand.\r\n\r\nHe placed Aman’s arm over his shoulder and slowly supported him as they walked.\r\n\r\nThe journey became harder.\r\n\r\nThe rain grew heavier.\r\n\r\nThe muddy path became slippery.\r\n\r\nEven though Rohan was tired, he never complained.\r\n\r\nAfter walking for some time, they found a small cave where they waited until the rain stopped.\r\n\r\nInside the cave they shared the last of their food and encouraged one another.\r\n\r\nWhen the weather became clear again, they continued walking home together.\r\n\r\nAs they reached the edge of the village, their worried families rushed toward them.\r\n\r\n\"We were so worried!\" their parents said.\r\n\r\nRohan explained everything that had happened.\r\n\r\n\"I couldn\'t leave Aman alone.\"\r\n\r\nHis father smiled proudly.\r\n\r\n\"You made the right choice.\"\r\n\r\nThe village elder gathered everyone together that evening.\r\n\r\nHe said,\r\n\r\n\"Today these two boys have shown us the true meaning of friendship.\"\r\n\r\nThe villagers clapped with joy.\r\n\r\nThe children asked the boys how they had stayed so brave.\r\n\r\nRohan smiled.\r\n\r\n\"When you care about someone, helping them isn\'t difficult.\"\r\n\r\nAman nodded.\r\n\r\n\"A real friend stands beside you when life becomes hard.\"\r\n\r\nFrom that day onward, everyone in the village called them \'Friends Forever.\'\r\n\r\nYears later, whenever children asked about true friendship, parents told them the story of Rohan and Aman.\r\n\r\nTheir adventure became a reminder that friendship is built on trust, kindness, honesty, and helping one another through every challenge.\r\n\r\nEven as they grew older, Rohan and Aman remained the best of friends, proving that true friendship lasts a lifetime.\r\n\r\n🌟 Moral of the Story\r\n\r\nA true friend stands by you in every situation. Friendship grows stronger through kindness, trust, and helping one another.', 0, 0, 0, 'published', '2026-07-24 18:42:29', '2026-09-28 11:52:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, 4, NULL),
(5, 1, NULL, 'The Brave Little Sparrow', NULL, '/uploads/stories/story-5.avif', '/uploads/stories/story-5.avif', '/uploads/stories/default-banner.avif', '3-5', '4', 'English', 'A tiny sparrow named Pia proves that courage isn\'t measured by size. When a powerful storm strikes the forest, she helps animals in need and becomes the bravest bird of all. A heartwarming adventure about bravery, kindness, and believing in yourself.', 'Far beyond the green hills, there was a beautiful forest filled with tall trees, colorful flowers, sparkling rivers, and cheerful birds. Every morning the forest woke up with the sweet songs of birds welcoming the sunshine.\r\n\r\nAmong all the birds lived a tiny sparrow named Pia. She was much smaller than the parrots, peacocks, and eagles. Although she was tiny, she had a kind heart and always dreamed of becoming brave.\r\n\r\nMany birds laughed at her.\r\n\r\n\"You are too small to do anything important,\" said a crow.\r\n\r\n\"You should stay close to your nest,\" teased a pigeon.\r\n\r\nPia smiled quietly. She knew that kindness was more important than being the biggest bird.\r\n\r\nEvery day Pia helped everyone she met. She carried tiny seeds to hungry birds, helped butterflies trapped in spider webs, and even guided lost baby squirrels back to their homes.\r\n\r\nOne afternoon, dark clouds covered the sky.\r\n\r\nThe wind began to blow harder than ever before.\r\n\r\nLeaves flew everywhere.\r\n\r\nThunder echoed across the forest.\r\n\r\nSoon heavy rain started pouring from the sky.\r\n\r\nThe strong wind shook the trees so violently that many nests fell onto the ground.\r\n\r\nBaby birds cried loudly.\r\n\r\nAnimals ran in every direction looking for shelter.\r\n\r\nMany large birds quickly flew away to safer places.\r\n\r\nPia looked around.\r\n\r\n\"I cannot leave everyone behind,\" she whispered.\r\n\r\nShe flew toward the nearest fallen nest.\r\n\r\nInside were three frightened baby birds.\r\n\r\n\"Don\'t worry,\" Pia said gently.\r\n\r\n\"I\'ll help you.\"\r\n\r\nOne by one, she carefully guided them beneath a large hollow tree where they would stay dry.\r\n\r\nThen she heard another cry.\r\n\r\nA tiny rabbit was trapped beneath broken branches.\r\n\r\nPia called loudly.\r\n\r\n\"Mr. Beaver! Mr. Deer! Please come quickly!\"\r\n\r\nThe beaver chewed through the branches while the deer carefully lifted them away.\r\n\r\nThe little rabbit was finally free.\r\n\r\nAs the storm became stronger, the river started overflowing.\r\n\r\nSeveral baby ducks couldn\'t cross back to their mother.\r\n\r\nPia gathered many birds together.\r\n\r\n\"We must work as a team.\"\r\n\r\nThe parrots carried leaves.\r\n\r\nThe woodpeckers collected sticks.\r\n\r\nThe squirrels tied small vines around them.\r\n\r\nTogether they built a tiny floating bridge.\r\n\r\nThe ducklings safely crossed to their mother.\r\n\r\nHours passed.\r\n\r\nThe storm slowly became weaker.\r\n\r\nFinally the clouds disappeared.\r\n\r\nGolden sunlight filled the forest once again.\r\n\r\nBeautiful rainbows stretched across the blue sky.\r\n\r\nEvery animal gathered beneath the oldest tree.\r\n\r\nThe wise owl spoke.\r\n\r\n\"Today we learned something very important.\"\r\n\r\nHe looked at Pia with a warm smile.\r\n\r\n\"The smallest bird showed the greatest courage.\"\r\n\r\nEvery animal clapped happily.\r\n\r\nThe eagle flew down beside Pia.\r\n\r\n\"I thought bravery belonged only to the strongest.\"\r\n\r\n\"I was wrong.\"\r\n\r\n\"You are the bravest bird in the forest.\"\r\n\r\nThe forest animals placed a tiny golden feather around Pia\'s neck as a symbol of courage.\r\n\r\nFrom that day onward, nobody laughed at the little sparrow again.\r\n\r\nChildren from nearby villages often visited the forest to hear the wonderful story of the brave little sparrow who never gave up.\r\n\r\nWhenever storms came again, everyone remembered Pia\'s words.\r\n\r\n\"Helping others is the greatest act of courage.\"\r\n\r\nThe forest became a happier and safer place because one tiny bird believed in herself.\r\n\r\n🌟 Moral of the Story\r\n\r\nTrue courage comes from the heart, not from size.', 0, 0, 0, 'published', '2026-07-25 06:44:59', '2026-09-28 11:52:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, 2, NULL),
(6, 1, NULL, 'The Honest Fox', NULL, '/uploads/stories/story-6.avif', '/uploads/stories/story-6.avif', '/uploads/stories/default-banner.avif', '5-7', '5', 'English', 'Finn, a clever young fox, discovers a bag full of gold coins deep inside the forest. Although he could keep the treasure, he chooses to search for its rightful owner. His exciting journey teaches everyone that honesty is the greatest treasure anyone can have.', 'Deep inside the beautiful Golden Forest lived a young fox named Finn. Unlike many other foxes, Finn was known not only for his cleverness but also for his honesty. Every animal in the forest trusted him because he never lied or cheated.\r\n\r\nEvery morning, Finn walked through the forest greeting everyone with a smile.\r\n\r\n\"Good morning, Mr. Rabbit!\"\r\n\r\n\"Hello, Mrs. Deer!\"\r\n\r\n\"Have a wonderful day, Little Squirrel!\"\r\n\r\nEveryone loved Finn because he always helped others whenever they needed him.\r\n\r\nOne sunny morning, Finn decided to explore a part of the forest he had never visited before. The birds were singing happily, butterflies danced among colorful flowers, and a cool breeze made the leaves rustle gently.\r\n\r\nAs he walked under a huge old oak tree, something shiny caught his eye.\r\n\r\n\"What is that?\" Finn wondered.\r\n\r\nHe carefully dug through the fallen leaves and discovered a heavy leather bag.\r\n\r\nWhen he opened it, his eyes grew wide.\r\n\r\nInside were hundreds of sparkling gold coins.\r\n\r\n\"Wow!\" Finn whispered.\r\n\r\n\"I\'ve never seen so much treasure.\"\r\n\r\nFor a moment he imagined all the wonderful things he could buy.\r\n\r\nA warm home.\r\n\r\nDelicious food.\r\n\r\nBeautiful clothes.\r\n\r\nBut then he shook his head.\r\n\r\n\"This treasure doesn\'t belong to me.\"\r\n\r\nJust then, Mr. Crow landed nearby.\r\n\r\n\"What did you find?\" he asked.\r\n\r\n\"A bag of gold coins,\" replied Finn.\r\n\r\nMr. Crow smiled.\r\n\r\n\"Keep it.\"\r\n\r\n\"No one will ever know.\"\r\n\r\nFinn smiled politely.\r\n\r\n\"I would know.\"\r\n\r\nMr. Crow flew away, surprised by the fox\'s answer.\r\n\r\nFinn continued walking through the forest asking every animal if they had lost a bag of gold.\r\n\r\nHe first visited Mrs. Rabbit.\r\n\r\n\"No,\" she said.\r\n\r\n\"I\'ve never owned any gold.\"\r\n\r\nNext he asked Mr. Bear.\r\n\r\nThe bear laughed loudly.\r\n\r\n\"If I had that much gold, I would build the biggest house in the forest!\"\r\n\r\nFinn smiled and continued his journey.\r\n\r\nHe crossed a sparkling river using an old wooden bridge.\r\n\r\nOn the other side of the river he met a group of birds.\r\n\r\n\"Have any of you lost this treasure?\" he asked.\r\n\r\nThey all shook their heads.\r\n\r\nAs the sun began to set, Finn reached a small village beside the forest.\r\n\r\nThere he saw an old woodcutter sitting quietly beneath a tree.\r\n\r\nThe man looked sad.\r\n\r\nFinn walked closer.\r\n\r\n\"Good evening.\"\r\n\r\n\"Is everything alright?\"\r\n\r\nThe old man sighed.\r\n\r\n\"I lost my life\'s savings.\"\r\n\r\n\"I was taking the money to repair my little house.\"\r\n\r\n\"It must have fallen somewhere in the forest.\"\r\n\r\nFinn opened the leather bag.\r\n\r\n\"Does it look like this?\"\r\n\r\nThe old man\'s eyes filled with tears.\r\n\r\n\"Yes!\"\r\n\r\n\"That\'s my bag!\"\r\n\r\n\"I searched everywhere.\"\r\n\r\n\"You found it!\"\r\n\r\nFinn happily handed him the treasure.\r\n\r\nThe old man hugged the young fox.\r\n\r\n\"You could have kept everything.\"\r\n\r\n\"Why didn\'t you?\"\r\n\r\nFinn smiled.\r\n\r\n\"My parents taught me that honesty is more valuable than gold.\"\r\n\r\nThe old man reached into the bag and took out a few gold coins.\r\n\r\n\"Please accept this reward.\"\r\n\r\nFinn gently shook his head.\r\n\r\n\"I don\'t need a reward.\"\r\n\r\n\"Seeing you happy is enough.\"\r\n\r\nThe old man insisted.\r\n\r\n\"Then allow me to give you something special.\"\r\n\r\nHe handed Finn a beautiful silver compass.\r\n\r\n\"This compass always points toward kindness.\"\r\n\r\n\"Whenever you help someone, it will remind you that you chose the right path.\"\r\n\r\nFinn thanked the old man.\r\n\r\nThe next morning the villagers heard about the honest fox who returned the lost treasure.\r\n\r\nSoon everyone in the forest knew the story.\r\n\r\nThe king of the forest invited Finn to a grand celebration.\r\n\r\nIn front of every animal, the wise owl announced,\r\n\r\n\"Today we honor someone whose honesty has inspired us all.\"\r\n\r\nThe elephant placed a golden medal around Finn\'s neck.\r\n\r\nThe rabbits cheered.\r\n\r\nThe birds sang.\r\n\r\nThe squirrels danced happily.\r\n\r\nEven Mr. Crow felt ashamed.\r\n\r\n\"I\'m sorry,\" he said.\r\n\r\n\"I told you to keep the treasure.\"\r\n\r\nFinn smiled kindly.\r\n\r\n\"It\'s never too late to choose honesty.\"\r\n\r\nFrom that day forward, every young animal learned the story of the Honest Fox.\r\n\r\nParents often told their children,\r\n\r\n\"If you ever wonder what is right, remember Finn.\"\r\n\r\nYears passed, but the silver compass remained with Finn wherever he went.\r\n\r\nWhenever someone needed help, the compass shimmered brightly, reminding him that true wealth is found not in money but in kindness, honesty, and a good heart.\r\n\r\nAnd so, Finn became one of the most respected animals in the entire forest.\r\n\r\nEveryone knew that if Finn gave his word, it could always be trusted.\r\n\r\n🌟 Moral of the Story\r\n\r\nHonesty is the greatest treasure anyone can have.', 0, 0, 0, 'published', '2026-07-25 06:59:14', '2026-09-28 11:52:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, 4, NULL),
(7, 1, NULL, 'The Rainbow After the Rain', NULL, '/uploads/stories/story-7.avif', '/uploads/stories/story-7.avif', '/uploads/stories/default-banner.avif', '7-9', '6', 'English', 'After several days of heavy rain, four curious friends discover a beautiful rainbow stretching across the sky. Believing it hides a magical secret, they begin an unforgettable journey through colorful flower fields, sparkling waterfalls, and enchanted forests. Along the way, they learn that hope, friendship, and kindness are the greatest treasures of all.', 'Once upon a time, in a cheerful little village surrounded by green hills and colorful gardens, lived four best friends named Emma, Noah, Lily, and Jack. They loved exploring nature together and dreamed of discovering magical places.\r\n\r\nFor three long days, dark clouds covered the sky.\r\n\r\nHeavy rain poured from morning until night.\r\n\r\nThe rivers became full, the flowers bent beneath the raindrops, and everyone stayed inside their homes.\r\n\r\nThe children looked sadly through their windows.\r\n\r\n\"I wish the sunshine would come back,\" said Emma.\r\n\r\n\"I miss playing outside,\" said Noah.\r\n\r\nTheir grandmother smiled warmly.\r\n\r\n\"Every storm brings something beautiful if you are patient.\"\r\n\r\nThe children wondered what she meant.\r\n\r\nThe next morning, the rain finally stopped.\r\n\r\nGolden sunlight slowly pushed the clouds away.\r\n\r\nTiny drops of water sparkled on every leaf like diamonds.\r\n\r\nBirds began singing again.\r\n\r\nButterflies fluttered through the gardens.\r\n\r\nThen Lily looked toward the sky.\r\n\r\n\"Look!\"\r\n\r\nA huge rainbow stretched across the bright blue sky.\r\n\r\nIts beautiful colors shined brighter than anything they had ever seen.\r\n\r\nRed.\r\n\r\nOrange.\r\n\r\nYellow.\r\n\r\nGreen.\r\n\r\nBlue.\r\n\r\nIndigo.\r\n\r\nViolet.\r\n\r\n\"It looks like a magical bridge!\" Jack shouted excitedly.\r\n\r\nEmma smiled.\r\n\r\n\"Let\'s follow it!\"\r\n\r\nThe four friends packed a small basket with fruit, sandwiches, and water before beginning their adventure.\r\n\r\nThey walked through a meadow filled with colorful flowers dancing in the gentle breeze.\r\n\r\nAlong the way they met a little rabbit sitting beside a muddy puddle.\r\n\r\n\"My family is trapped on the other side,\" the rabbit said sadly.\r\n\r\nWithout hesitation, Noah gathered a few strong branches while Jack collected smooth stones.\r\n\r\nTogether they built a tiny bridge.\r\n\r\nThe rabbit happily crossed and hugged them.\r\n\r\n\"Thank you for helping me.\"\r\n\r\nAs they continued walking, they reached a sparkling waterfall.\r\n\r\nIts crystal-clear water shimmered beneath the sunlight.\r\n\r\nTiny rainbow-colored fish jumped happily in the river.\r\n\r\nNearby, they heard a bird crying.\r\n\r\nA little bluebird had fallen from its nest.\r\n\r\nEmma carefully lifted the baby bird into her hands.\r\n\r\nLily climbed onto a large rock while Jack gently placed the nest back onto a safe tree branch.\r\n\r\nThe bird\'s mother chirped happily.\r\n\r\n\"You have kind hearts.\"\r\n\r\nShe gave each child a beautiful rainbow feather.\r\n\r\nThe children thanked her and continued their journey.\r\n\r\nSoon they entered an enchanted forest.\r\n\r\nTall trees formed green arches above them.\r\n\r\nColorful butterflies filled the air.\r\n\r\nFriendly squirrels gathered nuts.\r\n\r\nGentle deer watched from behind the trees.\r\n\r\nIn the center of the forest stood a wise old owl.\r\n\r\n\"Welcome, young explorers,\" the owl said.\r\n\r\n\"You may continue only if your hearts are filled with kindness.\"\r\n\r\nThe children smiled.\r\n\r\n\"We always help others whenever we can.\"\r\n\r\nThe owl nodded proudly.\r\n\r\n\"You have already passed the first test.\"\r\n\r\nHe pointed toward a glowing path made of colorful flowers.\r\n\r\nFollowing the path, the children reached a field unlike anything they had ever seen.\r\n\r\nEvery flower shined with a different color of the rainbow.\r\n\r\nGolden bees buzzed happily from flower to flower.\r\n\r\nTiny fairies danced above the blossoms.\r\n\r\nOne fairy flew toward the children.\r\n\r\n\"You have helped every creature you met today.\"\r\n\r\n\"Because of your kindness, the Rainbow Garden has become brighter.\"\r\n\r\nShe waved her sparkling wand.\r\n\r\nSuddenly, a golden path appeared beneath the rainbow.\r\n\r\nThe children carefully walked across it.\r\n\r\nAt the end of the rainbow stood a magnificent crystal tree.\r\n\r\nIts branches sparkled with thousands of colorful lights.\r\n\r\nHanging from one branch was a glowing treasure chest.\r\n\r\nThe children opened it slowly.\r\n\r\nInside there was no gold.\r\n\r\nNo diamonds.\r\n\r\nNo jewels.\r\n\r\nInstead, they found a shining golden book.\r\n\r\nThe cover read:\r\n\r\n\"The Greatest Treasure.\"\r\n\r\nEmma opened the first page.\r\n\r\nIt said,\r\n\r\n\"The greatest treasure is not something you can hold.\r\n\r\nIt is the kindness you show, the friendships you build, and the happy memories you create.\"\r\n\r\nThe children smiled.\r\n\r\nThey finally understood what Grandma had meant.\r\n\r\nAfter every storm comes something beautiful.\r\n\r\nNot just rainbows in the sky...\r\n\r\n...but hope in our hearts.\r\n\r\nThe fairy handed each child a tiny crystal shaped like a rainbow.\r\n\r\n\"Whenever you choose kindness,\" she said,\r\n\r\n\"your crystal will glow.\"\r\n\r\nAs the sun began to set, the children returned home.\r\n\r\nTheir families listened with amazement as they shared their adventure.\r\n\r\nGrandma smiled gently.\r\n\r\n\"I knew the rainbow would teach you something special.\"\r\n\r\nFrom that day on, the four friends continued helping everyone they met.\r\n\r\nWhenever storms filled the sky, they never felt afraid.\r\n\r\nInstead, they smiled and waited patiently.\r\n\r\nBecause they knew...\r\n\r\nAfter every storm...\r\n\r\nA beautiful rainbow always appears.\r\n\r\nAnd with it comes new hope, new adventures, and new friendships.\r\n\r\nThe village became happier than ever before, and every child remembered the magical journey to the end of the rainbow.\r\n\r\n🌈 Moral of the Story\r\n\r\nEvery storm is followed by brighter days. Hope, kindness, and friendship make every journey beautiful.', 0, 0, 0, 'published', '2026-07-25 07:03:19', '2026-09-28 11:52:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, 6, NULL),
(8, 6, NULL, 'The Kind Elephant', NULL, '/uploads/stories/story-8.avif', '/uploads/stories/story-8.avif', '/uploads/stories/default-banner.avif', '3-6 years', '5', 'English', 'Meet Ella, the gentle elephant who spends every day helping the animals of the jungle. Whether it\'s rescuing a trapped rabbit, sharing water during a hot summer, or protecting tiny birds, Ella never expects anything in return. One day, when she finds herself in danger, the entire jungle comes together to help their kind friend, proving that every act of kindness is always remembered.', 'In the middle of a beautiful green jungle lived a gentle elephant named Ella. She was the biggest animal in the forest, but she was also the kindest.\r\n\r\nEvery morning, Ella woke up early to greet the rising sun. She loved walking through the jungle, listening to the birds sing and watching butterflies dance among the colorful flowers.\r\n\r\nEvery animal knew Ella because she was always ready to help.\r\n\r\nIf a monkey dropped bananas from a tall tree, Ella picked them up.\r\n\r\nIf little rabbits couldn\'t reach sweet fruits, Ella gently lowered the branches with her long trunk.\r\n\r\nIf thirsty animals needed water, Ella carried fresh water from the river.\r\n\r\nEveryone loved Ella.\r\n\r\nOne sunny morning, Ella was walking toward the river when she heard someone crying.\r\n\r\n\"Help! Help!\"\r\n\r\nShe followed the sound and found a tiny rabbit trapped beneath a fallen tree branch.\r\n\r\n\"Don\'t be afraid,\" Ella said kindly.\r\n\r\nUsing her strong trunk, she carefully lifted the heavy branch.\r\n\r\nThe little rabbit jumped free.\r\n\r\n\"Thank you, Ella!\" he said happily.\r\n\r\n\"You saved me.\"\r\n\r\nElla smiled.\r\n\r\n\"I\'m always happy to help.\"\r\n\r\nThe rabbit ran home safely.\r\n\r\nA little farther along the path, Ella met a family of birds.\r\n\r\nTheir nest had fallen during the night.\r\n\r\nThe baby birds could not fly.\r\n\r\nElla gently picked up the nest with her trunk.\r\n\r\nShe carefully placed it back on a strong tree branch.\r\n\r\nThe mother bird chirped happily.\r\n\r\n\"You are the kindest elephant in the jungle.\"\r\n\r\nElla continued her walk with a smile.\r\n\r\nAs summer arrived, the weather became very hot.\r\n\r\nThe rivers became smaller every day.\r\n\r\nMany animals became thirsty.\r\n\r\nWithout waiting to be asked, Ella carried water from the deepest part of the river.\r\n\r\nShe filled small ponds for the deer.\r\n\r\nShe poured water into little holes for rabbits and squirrels.\r\n\r\nShe even sprayed cool water over the monkeys so they could stay comfortable.\r\n\r\nThe jungle animals were very thankful.\r\n\r\nOne afternoon, the wise owl gathered everyone beneath the oldest banyan tree.\r\n\r\n\"We should celebrate Ella\'s kindness,\" he said.\r\n\r\nEvery animal agreed.\r\n\r\nThey planned a surprise celebration.\r\n\r\nThe monkeys collected fresh bananas.\r\n\r\nThe rabbits gathered sweet carrots.\r\n\r\nThe parrots decorated the trees with colorful flowers.\r\n\r\nThe butterflies filled the air with beautiful colors.\r\n\r\nJust before the celebration began, dark clouds covered the sky.\r\n\r\nHeavy rain started falling.\r\n\r\nThe ground became muddy.\r\n\r\nAs Ella hurried to help a family of deer cross the river, she stepped into a deep muddy swamp.\r\n\r\nSlowly...\r\n\r\nShe began sinking.\r\n\r\nThe mud became thicker with every step.\r\n\r\nElla tried pulling herself free, but she could not move.\r\n\r\nShe called for help.\r\n\r\nHer loud trumpet echoed through the jungle.\r\n\r\nSoon every animal heard her.\r\n\r\nThe rabbit she had rescued came running first.\r\n\r\n\"We must save Ella!\"\r\n\r\nThe monkeys quickly gathered long vines.\r\n\r\nThe elephants pushed from behind.\r\n\r\nThe beavers built a strong wooden path.\r\n\r\nThe birds flew above, showing everyone the safest route.\r\n\r\nEven the tiny ants carried small stones to make the ground firmer.\r\n\r\nEvery animal worked together.\r\n\r\n\"Pull!\"\r\n\r\n\"Push!\"\r\n\r\n\"Don\'t give up!\"\r\n\r\nAfter many minutes of hard work...\r\n\r\nElla slowly climbed out of the muddy swamp.\r\n\r\nEveryone cheered.\r\n\r\n\"We did it!\"\r\n\r\nElla smiled with happy tears.\r\n\r\n\"Thank you, my friends.\"\r\n\r\nThe wise owl said,\r\n\r\n\"Today we have learned something very important.\"\r\n\r\n\"When you spend your life helping others, they will always be there when you need them.\"\r\n\r\nThat evening, the animals continued their celebration.\r\n\r\nThe lion presented Ella with a beautiful golden flower crown.\r\n\r\n\"You are not only the strongest animal,\" he said.\r\n\r\n\"You have the biggest heart.\"\r\n\r\nThe jungle echoed with laughter, music, and dancing.\r\n\r\nFrom that day forward, the animals worked together to help one another, just as Ella had always done.\r\n\r\nWhenever a young animal asked why kindness was so important, the elders smiled and told the wonderful story of The Kind Elephant.\r\n\r\nChildren from nearby villages loved hearing about Ella and learned that even the smallest act of kindness can change someone\'s day.\r\n\r\nYears later, the jungle became known as the happiest forest because its animals believed in helping each other.\r\n\r\nAnd every morning, as the sun rose over the trees, Ella continued her walks, greeting every animal with the same warm smile that had made her everyone\'s favorite friend.\r\n\r\n🌟 Moral of the Story\r\n\r\nKindness always comes back to you. Helping others with love and compassion makes the world a happier place.', 0, 0, 0, 'published', '2026-07-25 07:16:31', '2026-09-28 11:52:22', 'elephant', '🐘', '#BB8FCE', '#BB8FCE', '#CEA8D8', '#DEBCE2', 'There was a big elephant who was very kind to everyone. One day, the elephant saw a group of small animals trapped in a pit. They were crying for help. The elephant used his long trunk to reach down and pull the animals to safety. Another day, a bird fell from its nest and the elephant caught it gently. All the animals loved the elephant because he was always ready to help others. The elephant taught everyone that kindness is the most important thing.', 'Kindness makes you truly strong.', '🌴 Forest', 8, 1, 1, NULL);
INSERT INTO `stories` (`id`, `category_id`, `author_id`, `title`, `slug`, `image`, `image_url`, `banner_image`, `age_group`, `read_time`, `language`, `description`, `story`, `views`, `likes`, `featured`, `status`, `created_at`, `updated_at`, `story_key`, `emoji`, `color`, `gradient_start`, `gradient_middle`, `gradient_end`, `content`, `moral`, `setting`, `sort_order`, `is_active`, `class_id`, `audio_url`) VALUES
(9, 7, NULL, 'The Lost Star', NULL, '/uploads/stories/story-9.avif', '/uploads/stories/story-9.avif', '/uploads/stories/default-banner.avif', '9-12', '5', 'English', 'One magical morning, a tiny shining star named Twinkle accidentally falls from the sky into an enchanted forest. Lost and frightened, the little star meets kind animals and brave children who promise to help it return home. Together they go on an unforgettable adventure filled with friendship, teamwork, and magical discoveries. Along the way, everyone learns that even the smallest light can brighten the whole world.', 'High above the clouds, where the night sky sparkled with millions of stars, lived a tiny star named Twinkle. Although Twinkle was the smallest star in the sky, it shone with a bright golden light.\r\n\r\nEvery evening, Twinkle loved lighting up the sky for children below.\r\n\r\nThe Moon often smiled and said,\r\n\r\n\"Your little light brings big smiles.\"\r\n\r\nTwinkle beamed with happiness.\r\n\r\nOne beautiful morning, while dancing among the clouds, Twinkle chased a playful shooting star. Suddenly, a strong gust of wind pushed Twinkle too far.\r\n\r\n\"Oh no!\" cried Twinkle.\r\n\r\nThe little star slipped from the sky and tumbled through fluffy white clouds.\r\n\r\nDown...\r\n\r\nDown...\r\n\r\nDown...\r\n\r\nUntil...\r\n\r\nPoof!\r\n\r\nTwinkle landed gently in a beautiful enchanted forest.\r\n\r\nThe forest was filled with colorful flowers, sparkling rivers, giant trees, singing birds, and playful butterflies.\r\n\r\nBut Twinkle looked around sadly.\r\n\r\n\"I don\'t know how to get back home.\"\r\n\r\nA curious rabbit named Benny hopped over.\r\n\r\n\"Hello! Why are you crying?\"\r\n\r\n\"I\'ve fallen from the sky,\" Twinkle said softly.\r\n\r\n\"I need to find my way back.\"\r\n\r\nBenny smiled kindly.\r\n\r\n\"Don\'t worry.\"\r\n\r\n\"We\'ll help you.\"\r\n\r\nSoon, many forest friends gathered.\r\n\r\nA wise owl named Oliver.\r\n\r\nA cheerful squirrel named Coco.\r\n\r\nA gentle deer named Daisy.\r\n\r\nA colorful parrot named Rio.\r\n\r\nThey all promised to help Twinkle.\r\n\r\nThe wise owl looked toward the tallest mountain.\r\n\r\n\"At the top of Rainbow Mountain grows the Sky Flower.\"\r\n\r\n\"It blooms only once each day.\"\r\n\r\n\"Its magical light can send Twinkle back home.\"\r\n\r\nEveryone cheered.\r\n\r\n\"Let\'s go!\"\r\n\r\nThe friends began their exciting journey.\r\n\r\nFirst, they crossed a sparkling river.\r\n\r\nThe bridge had broken during a recent storm.\r\n\r\nThe beavers quickly worked together to build a new wooden bridge.\r\n\r\nTwinkle thanked them.\r\n\r\nNext, they walked through a colorful flower meadow.\r\n\r\nThousands of butterflies danced around them.\r\n\r\nOne butterfly became trapped inside a spider web.\r\n\r\nWithout hesitation, Twinkle used its gentle light to help Benny carefully free the butterfly.\r\n\r\n\"Thank you,\" she smiled.\r\n\r\nThe butterflies formed a glowing rainbow above the travelers.\r\n\r\nAs evening approached, they entered Whispering Woods.\r\n\r\nThe trees gently whispered magical songs.\r\n\r\nTiny fireflies lit the path like glowing lanterns.\r\n\r\nSuddenly, they heard a frightened cry.\r\n\r\nA baby bird had fallen from its nest.\r\n\r\nDaisy carefully lifted the bird onto her back.\r\n\r\nOliver the owl guided everyone to the nest high in an old tree.\r\n\r\nRio gently returned the baby bird to its family.\r\n\r\nThe grateful birds sang a beautiful melody for the travelers.\r\n\r\nThe next morning, they reached Rainbow Mountain.\r\n\r\nIt was steep and rocky.\r\n\r\nEveryone climbed together.\r\n\r\nWhen Benny became tired, Daisy encouraged him.\r\n\r\nWhen Coco slipped, Oliver helped him stand.\r\n\r\nNobody gave up.\r\n\r\nFinally, they reached the mountain\'s peak.\r\n\r\nIn the center grew the magical Sky Flower.\r\n\r\nIts glowing petals shimmered with every color of the rainbow.\r\n\r\nTwinkle gently touched the flower.\r\n\r\nImmediately, a beam of golden light shot into the sky.\r\n\r\nThe clouds opened.\r\n\r\nThe Moon appeared with a warm smile.\r\n\r\n\"There you are, Twinkle!\"\r\n\r\n\"We\'ve all been waiting for you.\"\r\n\r\nTwinkle looked at the wonderful friends who had helped along the journey.\r\n\r\n\"I don\'t want to leave without thanking everyone.\"\r\n\r\nThe Moon smiled.\r\n\r\n\"Kindness always creates lasting friendships.\"\r\n\r\nTwinkle hugged every animal.\r\n\r\n\"Thank you for believing in me.\"\r\n\r\nThe Sky Flower glowed even brighter.\r\n\r\nSlowly, Twinkle floated upward.\r\n\r\nHigher...\r\n\r\nHigher...\r\n\r\nPast the clouds.\r\n\r\nBack into the beautiful night sky.\r\n\r\nThat evening, children everywhere noticed one little star shining brighter than ever before.\r\n\r\nEvery night, Twinkle twinkled with extra happiness, remembering the amazing friends in the enchanted forest.\r\n\r\nSometimes, Twinkle sent tiny golden sparkles down to the forest below.\r\n\r\nWhenever the animals saw those sparkling lights, they smiled.\r\n\r\n\"Our little friend is saying hello.\"\r\n\r\nThe forest remained magical, filled with kindness, laughter, and friendship.\r\n\r\nChildren who visited the forest often heard the story of the little star who had once been lost but found something even more valuable than home.\r\n\r\nTrue friends.\r\n\r\nAnd whenever anyone looked at the brightest little star in the night sky, they remembered that no one is ever truly alone when they have friends who care.\r\n\r\nTwinkle continued lighting the night for children around the world, reminding everyone that even the smallest light can shine brightly enough to guide others.\r\n\r\n🌟 Moral of the Story\r\n\r\nHelping others and working together can overcome any challenge. Even the smallest light can make the biggest difference in the world.', 0, 0, 0, 'published', '2026-07-25 07:18:16', '2026-09-28 11:52:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, 8, NULL),
(10, 1, NULL, 'The Secret Castle', NULL, '/uploads/stories/story-10.avif', '/uploads/stories/story-10.avif', '/uploads/stories/default-banner.avif', '5-7', '6', 'English', 'Hidden deep inside an enchanted forest lies an ancient castle that has remained a mystery for hundreds of years. When four adventurous friends discover a magical map, they set out on an unforgettable journey filled with secret passages, magical creatures, exciting puzzles, and hidden treasures. Along the way, they learn that courage, teamwork, and friendship are the greatest treasures anyone can find.', 'Long ago, near a peaceful village surrounded by green hills and sparkling rivers, there stood an old library filled with dusty books and ancient maps. Most children thought it was an ordinary place, but four best friends—Sophia, Liam, Mia, and Ethan—believed every old book held a hidden adventure.\r\n\r\nOne rainy afternoon, while exploring the library, Sophia noticed a strange golden book tucked away on the highest shelf.\r\n\r\n\"Look at this!\" she called excitedly.\r\n\r\nThe friends carefully opened the book.\r\n\r\nInside they discovered an old map with glowing golden lines. At the top, elegant letters read:\r\n\r\n\"The Secret Castle – Only the Brave and Kind May Enter.\"\r\n\r\nThe children looked at one another with excitement.\r\n\r\n\"Let\'s find it!\" said Liam.\r\n\r\nThe next morning, they packed food, water, flashlights, and a compass before following the mysterious map into the enchanted forest.\r\n\r\nAs they entered the forest, sunlight filtered through the tall trees, colorful butterflies fluttered around them, and birds sang cheerful songs. The air smelled of fresh flowers and pine trees.\r\n\r\nAfter walking for hours, they reached a sparkling river.\r\n\r\nThe bridge had collapsed during a storm.\r\n\r\n\"We need another way across,\" Mia said.\r\n\r\nEthan gathered strong branches while Liam collected vines. Sophia tied everything together, and together they built a sturdy bridge.\r\n\r\n\"Teamwork saves the day!\" Ethan laughed.\r\n\r\nSoon they crossed safely.\r\n\r\nFarther into the forest they found a family of tiny squirrels trying to carry heavy acorns to their home.\r\n\r\nThe children gladly helped.\r\n\r\nThe grateful squirrels pointed toward a hidden path covered with colorful flowers.\r\n\r\n\"This shortcut will lead you to the castle,\" they chirped.\r\n\r\nAs the sun climbed higher, the children reached a giant stone gate covered in vines.\r\n\r\nIn the center was a glowing message:\r\n\r\n\"Only those with kind hearts may enter.\"\r\n\r\nThe gate slowly opened.\r\n\r\nBeyond it stood the most magnificent castle they had ever seen.\r\n\r\nIts tall towers sparkled in the sunlight.\r\n\r\nGolden flags waved gently in the breeze.\r\n\r\nBeautiful gardens surrounded the castle, filled with roses, fountains, and singing birds.\r\n\r\nInside, they discovered long hallways decorated with glowing paintings.\r\n\r\nOne painting suddenly spoke.\r\n\r\n\"Welcome, young adventurers.\"\r\n\r\n\"To discover the castle\'s greatest treasure, you must solve three challenges.\"\r\n\r\nThe children nodded bravely.\r\n\r\nThe First Challenge\r\n\r\nThe first room contained a giant puzzle made of colorful stones.\r\n\r\nEach stone showed a different forest animal.\r\n\r\nWorking together, the friends carefully arranged the stones.\r\n\r\nClick!\r\n\r\nA secret door opened.\r\n\r\nThe Second Challenge\r\n\r\nThe next room was completely dark.\r\n\r\nHundreds of tiny lanterns hung from the ceiling.\r\n\r\nA note read:\r\n\r\n\"Only kindness can light the way.\"\r\n\r\nThe children remembered every good deed they had done during their journey.\r\n\r\nAs they spoke about helping the squirrels, sharing food, and building the bridge, each lantern began glowing one by one until the room shone like daylight.\r\n\r\nAnother hidden door slowly opened.\r\n\r\nThe Third Challenge\r\n\r\nFinally, they entered the largest room in the castle.\r\n\r\nAt its center stood a magnificent golden treasure chest.\r\n\r\nBut beside it was a frightened baby dragon trapped beneath a fallen stone pillar.\r\n\r\nWithout thinking about the treasure, the children rushed to help.\r\n\r\nTogether they carefully lifted the heavy stones and freed the little dragon.\r\n\r\nThe dragon smiled gratefully.\r\n\r\n\"You chose kindness over treasure.\"\r\n\r\nSuddenly, the room filled with sparkling golden light.\r\n\r\nA wise old wizard appeared.\r\n\r\n\"For hundreds of years, this castle has waited for children with brave hearts.\"\r\n\r\n\"The greatest treasure was never gold.\"\r\n\r\nHe opened the treasure chest.\r\n\r\nInside were beautiful books filled with stories, maps of magical lands, and glowing crystals that represented Courage, Friendship, Kindness, and Wisdom.\r\n\r\nThe wizard handed each child one glowing crystal.\r\n\r\n\"These are gifts that will remind you to always help others and never stop exploring.\"\r\n\r\nAs the children left the castle, the gardens bloomed with even more colorful flowers.\r\n\r\nFriendly birds sang joyful songs, and butterflies danced in the warm sunshine.\r\n\r\nWhen they returned to their village, everyone listened with amazement as the friends shared their incredible adventure.\r\n\r\nSome people searched for the castle but could never find it.\r\n\r\nThe children smiled because they knew its secret.\r\n\r\nThe castle only appeared to those who were kind, honest, brave, and willing to help others.\r\n\r\nFrom that day onward, Sophia, Liam, Mia, and Ethan continued exploring the world together, always remembering the lessons they had learned inside the Secret Castle.\r\n\r\nEvery year, they visited the enchanted forest hoping to catch another glimpse of the magical castle hidden among the trees.\r\n\r\nSometimes, as the sun set behind the hills, they could see its golden towers shining in the distance.\r\n\r\nAnd whenever children asked them about the greatest treasure they had ever found, they always smiled and replied,\r\n\r\n\"It wasn\'t gold or jewels.\"\r\n\r\n\"It was the friendship we shared and the kindness we showed along the way.\"\r\n\r\nThe Secret Castle remained hidden for generations, waiting patiently for the next group of brave children whose hearts were filled with courage, kindness, and friendship.\r\n\r\n🏰 Moral of the Story\r\n\r\nThe greatest treasure is not gold or jewels—it is friendship, kindness, courage, and teamwork. Together, we can overcome every challenge and create unforgettable adventures.', 0, 0, 0, 'published', '2026-07-25 07:20:03', '2026-09-28 11:52:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, 4, NULL),
(11, 4, NULL, 'The Laughing Magic Balloon', NULL, '/uploads/stories/story-11.avif', '/uploads/stories/story-11.avif', '/uploads/stories/default-banner.avif', '3-5', '6', 'English', 'When a cheerful little boy discovers a magical balloon that laughs with every smile, an ordinary day turns into an unforgettable adventure. Together, they float through colorful skies, enchanted forests, sparkling rivers, and fluffy clouds, spreading happiness wherever they go. This heartwarming story teaches children that joy becomes even greater when it is shared with others.', 'In a cheerful little village surrounded by green hills and colorful gardens lived a curious seven-year-old boy named Oliver. He loved playing outdoors, making new friends, and helping everyone he met.\r\n\r\nOne bright sunny morning, the village held its annual Spring Festival.\r\n\r\nThe streets were decorated with colorful flowers, bright ribbons, music, and delicious treats. Children laughed while playing games, artists painted beautiful pictures, and musicians filled the air with happy songs.\r\n\r\nOliver wandered through the festival, looking at toys, sweets, and colorful balloons.\r\n\r\nOne balloon immediately caught his attention.\r\n\r\nIt was unlike any balloon he had ever seen.\r\n\r\nIt shimmered with every color of the rainbow.\r\n\r\nTiny golden stars sparkled across its surface.\r\n\r\nAs Oliver gently touched it...\r\n\r\n\"Ha... Ha... Ha!\"\r\n\r\nThe balloon laughed!\r\n\r\nOliver jumped in surprise.\r\n\r\n\"You can laugh?\"\r\n\r\nThe balloon bounced happily.\r\n\r\n\"Of course!\"\r\n\r\n\"My name is Bubbles.\"\r\n\r\n\"I am the Laughing Magic Balloon.\"\r\n\r\nOliver couldn\'t stop smiling.\r\n\r\n\"You can talk too?\"\r\n\r\n\"Only to children with kind hearts,\" Bubbles replied.\r\n\r\nJust then, a gentle breeze lifted the balloon into the sky.\r\n\r\n\"Hold on tight!\"\r\n\r\nBefore Oliver knew it, both of them floated high above the village.\r\n\r\nBelow them, the houses looked like tiny toy blocks.\r\n\r\nThe rivers sparkled like silver ribbons.\r\n\r\nThe trees looked like fluffy green clouds.\r\n\r\n\"This is amazing!\" Oliver laughed.\r\n\r\nTheir first stop was the Rainbow Meadow.\r\n\r\nHundreds of butterflies danced among colorful flowers.\r\n\r\nThe flowers giggled whenever the wind tickled them.\r\n\r\nNearby sat a little girl who looked sad.\r\n\r\n\"My kite is stuck in that tree,\" she whispered.\r\n\r\nOliver carefully guided Bubbles toward the tree.\r\n\r\nThe magical balloon stretched its string like a long rope.\r\n\r\nTogether they gently pulled the kite free.\r\n\r\nThe little girl smiled brightly.\r\n\r\n\"Thank you!\"\r\n\r\nAs soon as she smiled...\r\n\r\nBubbles laughed louder than ever.\r\n\r\n\"Ha! Ha! Ha!\"\r\n\r\nTiny sparkling stars floated into the air.\r\n\r\nEvery flower began blooming even brighter.\r\n\r\n\"The more happiness we create,\" Bubbles explained,\r\n\r\n\"the stronger my magic becomes.\"\r\n\r\nSoon they floated toward the Whispering Forest.\r\n\r\nThe tall trees softly sang songs with the wind.\r\n\r\nA family of squirrels searched everywhere.\r\n\r\n\"Our baby squirrel is missing!\"\r\n\r\nOliver quickly looked around.\r\n\r\nHe spotted the little squirrel sitting safely inside a hollow tree.\r\n\r\nWith Bubbles\' help, Oliver carefully reached the tiny squirrel and reunited it with its family.\r\n\r\nThe grateful squirrels gave Oliver a basket of sweet forest berries.\r\n\r\nAs everyone smiled, the balloon filled the sky with colorful sparkles.\r\n\r\nNext they floated above the Crystal River.\r\n\r\nA family of ducklings couldn\'t cross because the current was too strong.\r\n\r\nOliver asked nearby beavers for help.\r\n\r\nWorking together, they built a small wooden bridge.\r\n\r\nThe ducklings safely crossed to their mother.\r\n\r\nAgain...\r\n\r\nBubbles burst into joyful laughter.\r\n\r\nThe sky filled with tiny glowing stars.\r\n\r\nSuddenly the balloon became even bigger.\r\n\r\n\"Your kindness is making my magic grow!\" Bubbles cheered.\r\n\r\nAs evening approached, dark clouds rolled across the sky.\r\n\r\nStrong winds began blowing.\r\n\r\nRain started falling.\r\n\r\n\"Oh no!\" Oliver shouted.\r\n\r\nThe balloon struggled to stay in the air.\r\n\r\nLightning flashed across the clouds.\r\n\r\n\"We need somewhere safe,\" Bubbles said.\r\n\r\nOliver noticed a bright rainbow shining in the distance.\r\n\r\nTogether they floated toward it.\r\n\r\nAt the end of the rainbow stood a beautiful cloud castle.\r\n\r\nFriendly cloud fairies welcomed them inside.\r\n\r\nThe Fairy Queen smiled warmly.\r\n\r\n\"I have watched your adventure today.\"\r\n\r\n\"You didn\'t seek treasure.\"\r\n\r\n\"You simply helped everyone you met.\"\r\n\r\nShe waved her sparkling wand.\r\n\r\nThe balloon glowed brighter than ever before.\r\n\r\n\"I have one special gift for both of you.\"\r\n\r\nShe gave Oliver a tiny golden bell.\r\n\r\n\"Whenever you ring this bell while helping someone, kindness will always find its way back to you.\"\r\n\r\nShe also gave Bubbles a shining golden ribbon.\r\n\r\n\"Now your laughter will spread happiness wherever you fly.\"\r\n\r\nAs the storm disappeared, the Fairy Queen gently guided Oliver back toward his village.\r\n\r\nThe Spring Festival was still filled with music and laughter.\r\n\r\nNo one realized Oliver had been gone only a few minutes.\r\n\r\nBefore floating away, Bubbles smiled.\r\n\r\n\"Whenever you make someone laugh...\"\r\n\r\n\"I\'ll always be close.\"\r\n\r\nThe balloon slowly floated into the bright blue sky, leaving behind a trail of rainbow-colored sparkles.\r\n\r\nFrom that day on, Oliver spent every day helping people in his village.\r\n\r\nWhenever someone smiled because of his kindness, a colorful balloon could sometimes be seen dancing among the clouds.\r\n\r\nChildren believed it was Bubbles, the Laughing Magic Balloon, reminding everyone that happiness grows when it is shared.\r\n\r\nAnd every Spring Festival, Oliver looked toward the sky with a smile, hoping to hear one familiar sound.\r\n\r\n\"Ha... Ha... Ha...\"\r\n\r\n🎈 Moral of the Story\r\n\r\nHappiness grows when we share it with others. A kind heart and a cheerful smile can brighten the whole world.', 0, 0, 0, 'published', '2026-07-25 07:24:13', '2026-09-28 11:52:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, 2, NULL),
(12, 6, NULL, 'The Whispering Clock Tower', NULL, '/uploads/stories/story-12.avif', '/uploads/stories/story-12.avif', '/uploads/stories/default-banner.avif', '3-5', '5', 'English', 'At the heart of an old village stands a mysterious clock tower that whispers magical secrets every midnight. Most people think the whispers are just the wind, but four curious children discover the truth. Their magical adventure through hidden rooms, glowing gears, and enchanted clocks teaches them that every moment is precious and should be filled with kindness, courage, and love.', 'Long ago, in the peaceful village of Sunnybrook, there stood a magnificent old clock tower that touched the clouds.\r\n\r\nIts golden clock shined brightly during the day, and every hour its bells echoed across the village.\r\n\r\nPeople believed the tower had stood there for hundreds of years.\r\n\r\nThe villagers often said,\r\n\r\n\"Listen carefully at midnight, and you\'ll hear the tower whisper.\"\r\n\r\nMost people laughed at the story.\r\n\r\n\"It\'s only the wind,\" they said.\r\n\r\nBut four best friends—Emma, Noah, Ava, and Liam—were determined to discover the truth.\r\n\r\nOne summer evening, they packed flashlights, sandwiches, and a notebook before quietly walking toward the old tower.\r\n\r\nAs the village slept peacefully, the children climbed the winding stone stairs.\r\n\r\nTick...\r\n\r\nTock...\r\n\r\nTick...\r\n\r\nTock...\r\n\r\nThe sound of the giant clock echoed through the tower.\r\n\r\nWhen the clock struck midnight...\r\n\r\nDONG!\r\n\r\nDONG!\r\n\r\nDONG!\r\n\r\nA soft whisper filled the room.\r\n\r\n\"Welcome, brave children...\"\r\n\r\nThe children looked around in surprise.\r\n\r\n\"Did you hear that?\" whispered Emma.\r\n\r\nSuddenly, the old clock face began glowing with golden light.\r\n\r\nA secret door slowly opened behind the giant clock.\r\n\r\nInside was a magical staircase made of sparkling crystal.\r\n\r\nWithout hesitation, the friends walked inside.\r\n\r\nThe staircase led them to a hidden room unlike anything they had ever imagined.\r\n\r\nHundreds of floating clocks filled the air.\r\n\r\nSome were tiny.\r\n\r\nSome were enormous.\r\n\r\nSome were shaped like flowers.\r\n\r\nOthers looked like stars and butterflies.\r\n\r\nEach clock glowed with beautiful colors.\r\n\r\nIn the center of the room stood a tiny silver owl.\r\n\r\n\"My name is Tick,\"\r\n\r\nthe owl said politely.\r\n\r\n\"I am the Guardian of Time.\"\r\n\r\nThe children couldn\'t believe their eyes.\r\n\r\n\"The Whispering Clock Tower protects every happy memory ever created.\"\r\n\r\n\"But lately, the Clock of Happiness has stopped.\"\r\n\r\n\"If it isn\'t repaired before sunrise, laughter will slowly disappear from the village.\"\r\n\r\nThe children gasped.\r\n\r\n\"We\'ll help!\"\r\n\r\nTick smiled.\r\n\r\n\"To repair the clock, you must collect three magical Time Crystals.\"\r\n\r\nThe First Crystal\r\n\r\nThe friends entered the Garden of Memories.\r\n\r\nEvery flower bloomed whenever someone remembered a happy moment.\r\n\r\nEmma remembered her grandmother teaching her how to bake cookies.\r\n\r\nImmediately, a golden flower bloomed.\r\n\r\nInside it rested the first crystal.\r\n\r\nThe Second Crystal\r\n\r\nNext they entered the Hall of Kindness.\r\n\r\nThere they found several tiny clock fairies trying to lift a heavy golden gear.\r\n\r\nWithout thinking, the children worked together and helped move it.\r\n\r\nThe fairies smiled.\r\n\r\n\"You chose kindness.\"\r\n\r\nA blue crystal appeared.\r\n\r\nThe Third Crystal\r\n\r\nFinally they reached the Room of Courage.\r\n\r\nA small bridge crossed a glowing river of light.\r\n\r\nAlthough everyone felt nervous, they encouraged one another.\r\n\r\nStep by step, they crossed safely.\r\n\r\nAt the end of the bridge floated the final crystal.\r\n\r\nThe children carefully placed all three crystals into the great Clock of Happiness.\r\n\r\nTick...\r\n\r\nTock...\r\n\r\nTick...\r\n\r\nTock...\r\n\r\nThe giant clock suddenly began shining brighter than the sun.\r\n\r\nGolden light spread across every room.\r\n\r\nThe floating clocks laughed happily.\r\n\r\nThe magical tower came alive once again.\r\n\r\nTick smiled proudly.\r\n\r\n\"You have saved the Whispering Clock Tower.\"\r\n\r\nThe children asked,\r\n\r\n\"What exactly do the whispers mean?\"\r\n\r\nTick gently replied,\r\n\r\n\"The whispers remind people to treasure every moment.\"\r\n\r\n\"Time is the greatest gift anyone receives.\"\r\n\r\n\"Spend it with kindness, friendship, and love.\"\r\n\r\nAs dawn approached, Tick led the children back to the entrance.\r\n\r\nBefore they left, he gave each of them a tiny silver pocket watch.\r\n\r\n\"It has no magic powers,\" he said.\r\n\r\n\"But whenever you hear it tick, remember to make every moment count.\"\r\n\r\nThe secret staircase slowly disappeared.\r\n\r\nThe hidden door quietly closed.\r\n\r\nWhen the villagers woke up that morning, everything felt brighter.\r\n\r\nChildren laughed louder.\r\n\r\nBirds sang sweeter songs.\r\n\r\nFlowers bloomed more beautifully than ever before.\r\n\r\nNo one knew what had happened during the night.\r\n\r\nOnly Emma, Noah, Ava, and Liam smiled whenever they heard the old clock ring.\r\n\r\nEvery midnight, the tower continued whispering gentle reminders to anyone willing to listen.\r\n\r\n\"Time is precious...\"\r\n\r\n\"Share kindness...\"\r\n\r\n\"Love your family...\"\r\n\r\n\"Help your friends...\"\r\n\r\nYears later, the four friends became adults, but they never forgot their magical adventure.\r\n\r\nWhenever they heard a clock ticking, they remembered that every second is an opportunity to do something kind.\r\n\r\nAnd the Whispering Clock Tower continued watching over Sunnybrook, keeping its magical secret safe for the next group of brave children who believed in wonder.\r\n\r\n🌟 Moral of the Story\r\n\r\nTime is life\'s greatest treasure. Use every moment wisely by spreading kindness, love, friendship, and happiness wherever you go.', 0, 0, 0, 'published', '2026-07-25 07:25:34', '2026-09-28 11:52:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, 1, NULL),
(13, 7, NULL, 'The Honest Little Sparrow', NULL, '/uploads/stories/story-13.avif', '/uploads/stories/story-13.avif', '/uploads/stories/default-banner.avif', '4-6 years', '5', 'English', 'Meet Pip, a tiny sparrow with a big heart who always tells the truth, even when it is difficult. When Pip discovers a precious golden necklace lost in the forest, he sets out on a journey to find its rightful owner. Along the way, he teaches everyone that honesty, kindness, and doing the right thing are worth more than any treasure.', 'Far away, beyond the green mountains and sparkling rivers, there was a beautiful forest called Sunny Forest. The forest was full of colorful flowers, tall trees, singing birds, playful rabbits, and friendly animals.\r\n\r\nAmong them lived a tiny sparrow named Pip.\r\n\r\nAlthough Pip was one of the smallest birds in the forest, everyone knew him for one special reason.\r\n\r\nHe was always honest.\r\n\r\nEvery morning, Pip greeted every animal with a cheerful chirp.\r\n\r\n\"Good morning, Rabbit!\"\r\n\r\n\"Hello, Deer!\"\r\n\r\n\"Have a wonderful day, Squirrel!\"\r\n\r\nEveryone smiled whenever Pip flew by.\r\n\r\nOne sunny morning, Pip was flying near a peaceful river when something shiny caught his eye.\r\n\r\nHe landed on a soft patch of grass.\r\n\r\nLying beneath a bush was a beautiful golden necklace decorated with sparkling blue gems.\r\n\r\nPip looked around.\r\n\r\n\"No one is here.\"\r\n\r\nFor a moment, he admired the beautiful necklace.\r\n\r\n\"It must belong to someone,\" he thought.\r\n\r\nInstead of keeping it, Pip gently picked it up with his tiny beak.\r\n\r\n\"I must find its owner.\"\r\n\r\nAs Pip flew through the forest, he met a clever crow.\r\n\r\n\"What are you carrying?\" asked the crow.\r\n\r\n\"A lost necklace.\"\r\n\r\nThe crow laughed.\r\n\r\n\"Keep it!\"\r\n\r\n\"No one will ever know.\"\r\n\r\nPip smiled politely.\r\n\r\n\"I would know.\"\r\n\r\nThe crow flew away, surprised by Pip\'s answer.\r\n\r\nSoon Pip met a playful monkey.\r\n\r\n\"You could trade that necklace for lots of delicious fruit,\" said the monkey.\r\n\r\nPip shook his head.\r\n\r\n\"If something isn\'t mine, I shouldn\'t keep it.\"\r\n\r\nThe monkey smiled.\r\n\r\n\"You really are honest.\"\r\n\r\nPip continued his journey.\r\n\r\nNear a beautiful waterfall, he found a family of rabbits.\r\n\r\n\"Have you lost this necklace?\" he asked.\r\n\r\nThe rabbits shook their heads.\r\n\r\n\"We\'ve never seen it before.\"\r\n\r\nFarther along the forest path, Pip met a wise old owl.\r\n\r\nThe owl carefully looked at the necklace.\r\n\r\n\"I remember seeing a little girl wearing one just like this.\"\r\n\r\n\"She lives in the small village beside the forest.\"\r\n\r\nWithout wasting any time, Pip flew toward the village.\r\n\r\nAs he arrived, he saw a little girl named Emily sitting beneath a tree.\r\n\r\nShe looked very sad.\r\n\r\n\"My grandmother\'s necklace is gone,\" she whispered.\r\n\r\n\"It was her birthday gift to me.\"\r\n\r\nPip gently landed beside her.\r\n\r\nHe placed the necklace into her hands.\r\n\r\nEmily\'s eyes filled with tears of joy.\r\n\r\n\"You found it!\"\r\n\r\n\"My grandmother gave this to me before she passed away.\"\r\n\r\n\"It means the world to me.\"\r\n\r\nEmily hugged the tiny sparrow carefully.\r\n\r\n\"Thank you.\"\r\n\r\nHer parents came running.\r\n\r\n\"We searched everywhere!\"\r\n\r\nThey smiled warmly at Pip.\r\n\r\n\"As a thank-you, please accept this bag of delicious bird seeds.\"\r\n\r\nPip smiled.\r\n\r\n\"I didn\'t help because I wanted a reward.\"\r\n\r\n\"I helped because it was the right thing to do.\"\r\n\r\nEmily\'s father nodded proudly.\r\n\r\n\"Honest hearts deserve kindness.\"\r\n\r\nHe gently placed a tiny golden feather around Pip\'s neck.\r\n\r\n\"It will remind everyone that honesty is the greatest treasure.\"\r\n\r\nThe next day, the animals gathered beneath the biggest tree in the forest.\r\n\r\nThe wise owl shared Pip\'s story.\r\n\r\nEvery animal applauded.\r\n\r\nEven the crow admitted,\r\n\r\n\"I was wrong.\"\r\n\r\n\"You taught us all an important lesson.\"\r\n\r\nThe monkey smiled.\r\n\r\n\"I\'ll always try to be honest too.\"\r\n\r\nFrom that day onward, young birds often visited Pip to learn about kindness and honesty.\r\n\r\nWhenever someone found something that didn\'t belong to them, they remembered Pip\'s words.\r\n\r\n\"The happiest heart is an honest heart.\"\r\n\r\nYears passed, but Pip\'s story was never forgotten.\r\n\r\nParents told their children about the tiny sparrow who chose honesty over treasure.\r\n\r\nChildren who visited Sunny Forest loved hearing about Pip\'s adventure.\r\n\r\nThey learned that telling the truth, helping others, and returning what belongs to someone else are the greatest gifts anyone can give.\r\n\r\nAnd every morning, as the sun rose above the forest, Pip happily flew through the trees, reminding everyone that even the smallest bird can inspire the biggest change.\r\n\r\n🌟 Moral of the Story\r\n\r\nHonesty is the greatest treasure. Always tell the truth and do the right thing, even when no one is watching.', 0, 0, 0, 'published', '2026-07-25 07:26:57', '2026-09-28 11:52:22', NULL, NULL, NULL, NULL, NULL, NULL, 'Far away, beyond the green mountains and sparkling rivers, there was a beautiful forest called Sunny Forest. The forest was full of colorful flowers, tall trees, singing birds, playful rabbits, and friendly animals.\r\n\r\nAmong them lived a tiny sparrow named Pip.\r\n\r\nAlthough Pip was one of the smallest birds in the forest, everyone knew him for one special reason.\r\n\r\nHe was always honest.\r\n\r\nEvery morning, Pip greeted every animal with a cheerful chirp.\r\n\r\n\"Good morning, Rabbit!\"\r\n\r\n\"Hello, Deer!\"\r\n\r\n\"Have a wonderful day, Squirrel!\"\r\n\r\nEveryone smiled whenever Pip flew by.\r\n\r\nOne sunny morning, Pip was flying near a peaceful river when something shiny caught his eye.\r\n\r\nHe landed on a soft patch of grass.\r\n\r\nLying beneath a bush was a beautiful golden necklace decorated with sparkling blue gems.\r\n\r\nPip looked around.\r\n\r\n\"No one is here.\"\r\n\r\nFor a moment, he admired the beautiful necklace.\r\n\r\n\"It must belong to someone,\" he thought.\r\n\r\nInstead of keeping it, Pip gently picked it up with his tiny beak.\r\n\r\n\"I must find its owner.\"\r\n\r\nAs Pip flew through the forest, he met a clever crow.\r\n\r\n\"What are you carrying?\" asked the crow.\r\n\r\n\"A lost necklace.\"\r\n\r\nThe crow laughed.\r\n\r\n\"Keep it!\"\r\n\r\n\"No one will ever know.\"\r\n\r\nPip smiled politely.\r\n\r\n\"I would know.\"\r\n\r\nThe crow flew away, surprised by Pip\'s answer.\r\n\r\nSoon Pip met a playful monkey.\r\n\r\n\"You could trade that necklace for lots of delicious fruit,\" said the monkey.\r\n\r\nPip shook his head.\r\n\r\n\"If something isn\'t mine, I shouldn\'t keep it.\"\r\n\r\nThe monkey smiled.\r\n\r\n\"You really are honest.\"\r\n\r\nPip continued his journey.\r\n\r\nNear a beautiful waterfall, he found a family of rabbits.\r\n\r\n\"Have you lost this necklace?\" he asked.\r\n\r\nThe rabbits shook their heads.\r\n\r\n\"We\'ve never seen it before.\"\r\n\r\nFarther along the forest path, Pip met a wise old owl.\r\n\r\nThe owl carefully looked at the necklace.\r\n\r\n\"I remember seeing a little girl wearing one just like this.\"\r\n\r\n\"She lives in the small village beside the forest.\"\r\n\r\nWithout wasting any time, Pip flew toward the village.\r\n\r\nAs he arrived, he saw a little girl named Emily sitting beneath a tree.\r\n\r\nShe looked very sad.\r\n\r\n\"My grandmother\'s necklace is gone,\" she whispered.\r\n\r\n\"It was her birthday gift to me.\"\r\n\r\nPip gently landed beside her.\r\n\r\nHe placed the necklace into her hands.\r\n\r\nEmily\'s eyes filled with tears of joy.\r\n\r\n\"You found it!\"\r\n\r\n\"My grandmother gave this to me before she passed away.\"\r\n\r\n\"It means the world to me.\"\r\n\r\nEmily hugged the tiny sparrow carefully.\r\n\r\n\"Thank you.\"\r\n\r\nHer parents came running.\r\n\r\n\"We searched everywhere!\"\r\n\r\nThey smiled warmly at Pip.\r\n\r\n\"As a thank-you, please accept this bag of delicious bird seeds.\"\r\n\r\nPip smiled.\r\n\r\n\"I didn\'t help because I wanted a reward.\"\r\n\r\n\"I helped because it was the right thing to do.\"\r\n\r\nEmily\'s father nodded proudly.\r\n\r\n\"Honest hearts deserve kindness.\"\r\n\r\nHe gently placed a tiny golden feather around Pip\'s neck.\r\n\r\n\"It will remind everyone that honesty is the greatest treasure.\"\r\n\r\nThe next day, the animals gathered beneath the biggest tree in the forest.\r\n\r\nThe wise owl shared Pip\'s story.\r\n\r\nEvery animal applauded.\r\n\r\nEven the crow admitted,\r\n\r\n\"I was wrong.\"\r\n\r\n\"You taught us all an important lesson.\"\r\n\r\nThe monkey smiled.\r\n\r\n\"I\'ll always try to be honest too.\"\r\n\r\nFrom that day onward, young birds often visited Pip to learn about kindness and honesty.\r\n\r\nWhenever someone found something that didn\'t belong to them, they remembered Pip\'s words.\r\n\r\n\"The happiest heart is an honest heart.\"\r\n\r\nYears passed, but Pip\'s story was never forgotten.\r\n\r\nParents told their children about the tiny sparrow who chose honesty over treasure.\r\n\r\nChildren who visited Sunny Forest loved hearing about Pip\'s adventure.\r\n\r\nThey learned that telling the truth, helping others, and returning what belongs to someone else are the greatest gifts anyone can give.\r\n\r\nAnd every morning, as the sun rose above the forest, Pip happily flew through the trees, reminding everyone that even the smallest bird can inspire the biggest change.\r\n\r\n🌟 Moral of the Story\r\n\r\nHonesty is the greatest treasure. Always tell the truth and do the right thing, even when no one is watching.', NULL, NULL, 0, 1, 3, NULL);

-- --------------------------------------------------------

--
-- Stand-in structure for view `story_categories`
-- (See below for the actual view)
--
CREATE TABLE `story_categories` (
`id` int(11)
,`name` varchar(100)
,`slug` varchar(100)
,`description` text
,`icon` varchar(100)
,`type` enum('story','video','all')
,`status` enum('active','inactive')
,`created_at` timestamp
,`updated_at` timestamp
);

-- --------------------------------------------------------

--
-- Table structure for table `story_characters`
--

CREATE TABLE `story_characters` (
  `id` int(11) NOT NULL,
  `story_id` int(11) NOT NULL,
  `character_name` varchar(100) NOT NULL,
  `character_emoji` varchar(20) DEFAULT '?',
  `sort_order` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `story_progress`
--

CREATE TABLE `story_progress` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `story_id` int(11) NOT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `read_time_seconds` int(11) DEFAULT 0,
  `last_page` int(11) DEFAULT 1,
  `completed_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `subscriptions`
--

CREATE TABLE `subscriptions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `plan_id` int(11) NOT NULL,
  `start_date` datetime NOT NULL,
  `end_date` datetime NOT NULL,
  `status` enum('active','expired','cancelled','trial') DEFAULT 'active',
  `auto_renew` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `amount` decimal(10,2) DEFAULT 0.00,
  `billing_cycle` varchar(50) DEFAULT 'monthly',
  `notes` varchar(255) DEFAULT NULL,
  `class_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `subscriptions`
--

INSERT INTO `subscriptions` (`id`, `user_id`, `plan_id`, `start_date`, `end_date`, `status`, `auto_renew`, `created_at`, `updated_at`, `amount`, `billing_cycle`, `notes`, `class_id`) VALUES
(1, 16, 3, '2026-09-20 07:16:49', '2027-09-20 07:16:49', 'active', 1, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 999.00, 'yearly', 'Enrolled in nursery', 1),
(2, 17, 2, '2026-09-20 07:16:49', '2026-10-20 07:16:49', 'active', 0, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in nursery', 1),
(3, 18, 2, '2026-09-20 07:16:49', '2026-10-20 07:16:49', 'active', 0, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in nursery', 1),
(4, 19, 3, '2026-09-20 07:16:49', '2027-09-20 07:16:49', 'active', 1, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 999.00, 'yearly', 'Enrolled in nursery', 1),
(5, 20, 2, '2026-08-11 07:16:49', '2026-09-10 07:16:49', 'expired', 0, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in nursery', 1),
(6, 23, 1, '2026-09-20 07:16:49', '2036-09-17 07:16:49', 'active', 0, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 0.00, 'lifetime', 'Enrolled in nursery', 1),
(7, 24, 3, '2026-09-20 07:16:49', '2027-09-20 07:16:49', 'active', 1, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 999.00, 'yearly', 'Enrolled in nursery', 1),
(8, 25, 2, '2026-09-20 07:16:49', '2026-10-20 07:16:49', 'active', 0, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in nursery', 1),
(9, 27, 2, '2026-09-20 07:16:49', '2026-10-20 07:16:49', 'active', 0, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in nursery', 1),
(10, 28, 3, '2026-09-20 07:16:49', '2027-09-20 07:16:49', 'active', 1, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 999.00, 'yearly', 'Enrolled in nursery', 1),
(11, 29, 1, '2026-09-20 07:16:49', '2036-09-17 07:16:49', 'active', 0, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 0.00, 'lifetime', 'Enrolled in nursery', 1),
(12, 30, 2, '2026-09-20 07:16:49', '2026-10-20 07:16:49', 'active', 0, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in nursery', 1),
(13, 31, 3, '2026-09-20 07:16:49', '2027-09-20 07:16:49', 'active', 1, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 999.00, 'yearly', 'Enrolled in nursery', 1),
(14, 32, 2, '2026-09-20 07:16:49', '2026-10-20 07:16:49', 'active', 0, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in nursery', 1),
(15, 33, 2, '2026-09-20 07:16:49', '2026-10-20 07:16:49', 'active', 0, '2026-09-25 07:16:49', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in nursery', 1),
(16, 72, 3, '2026-08-27 16:03:00', '2027-08-27 16:03:00', 'active', 1, '2026-09-26 10:33:00', '2026-09-28 11:52:22', 999.00, 'yearly', 'Enrolled in LKG', 2),
(17, 73, 2, '2026-09-11 16:03:00', '2026-10-11 16:03:00', 'active', 0, '2026-09-26 10:33:00', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in LKG', 2),
(18, 74, 2, '2026-09-01 16:03:00', '2026-10-01 16:03:00', 'active', 1, '2026-09-26 10:33:00', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in LKG', 2),
(19, 75, 1, '2026-07-28 16:03:00', '2036-07-25 16:03:00', 'active', 0, '2026-09-26 10:33:00', '2026-09-28 11:52:22', 0.00, 'lifetime', 'Enrolled in LKG', 2),
(20, 76, 2, '2026-08-07 16:03:00', '2026-09-06 16:03:00', 'expired', 0, '2026-09-26 10:33:00', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in LKG', 2),
(21, 77, 3, '2026-08-17 16:03:00', '2027-08-17 16:03:00', 'active', 1, '2026-09-26 10:33:00', '2026-09-28 11:52:22', 999.00, 'yearly', 'Enrolled in UKG', 3),
(22, 78, 2, '2026-09-14 16:03:00', '2026-10-14 16:03:00', 'active', 0, '2026-09-26 10:33:01', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in UKG', 3),
(23, 79, 3, '2026-09-06 16:03:00', '2027-09-06 16:03:00', 'active', 1, '2026-09-26 10:33:01', '2026-09-28 11:52:22', 999.00, 'yearly', 'Enrolled in UKG', 3),
(24, 80, 2, '2026-09-21 16:03:00', '2026-10-21 16:03:00', 'active', 0, '2026-09-26 10:33:01', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in UKG', 3),
(25, 81, 2, '2026-08-12 16:03:00', '2026-09-11 16:03:00', 'expired', 0, '2026-09-26 10:33:01', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in UKG', 3),
(26, 82, 3, '2026-08-22 16:03:00', '2027-08-22 16:03:00', 'active', 1, '2026-09-26 10:33:01', '2026-09-28 11:52:22', 999.00, 'yearly', 'Enrolled in CLASS1', 4),
(27, 83, 2, '2026-09-16 16:03:00', '2026-10-16 16:03:00', 'active', 0, '2026-09-26 10:33:01', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS1', 4),
(28, 84, 2, '2026-09-04 16:03:00', '2026-10-04 16:03:00', 'active', 1, '2026-09-26 10:33:01', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS1', 4),
(29, 85, 1, '2026-08-12 16:03:00', '2036-08-09 16:03:00', 'active', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 0.00, 'lifetime', 'Enrolled in CLASS1', 4),
(30, 86, 2, '2026-08-17 16:03:00', '2026-09-16 16:03:00', 'expired', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS1', 4),
(31, 87, 3, '2026-08-07 16:03:00', '2027-08-07 16:03:00', 'active', 1, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 999.00, 'yearly', 'Enrolled in CLASS2', 5),
(32, 88, 2, '2026-09-12 16:03:00', '2026-10-12 16:03:00', 'active', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS2', 5),
(33, 89, 2, '2026-09-08 16:03:00', '2026-10-08 16:03:00', 'active', 1, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS2', 5),
(34, 90, 1, '2026-07-18 16:03:00', '2036-07-15 16:03:00', 'active', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 0.00, 'lifetime', 'Enrolled in CLASS2', 5),
(35, 91, 2, '2026-08-19 16:03:00', '2026-09-18 16:03:00', 'expired', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS2', 5),
(36, 92, 3, '2026-08-12 16:03:00', '2027-08-12 16:03:00', 'active', 1, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 999.00, 'yearly', 'Enrolled in CLASS3', 6),
(37, 93, 2, '2026-09-10 16:03:00', '2026-10-10 16:03:00', 'active', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS3', 6),
(38, 94, 2, '2026-09-06 16:03:00', '2026-10-06 16:03:00', 'active', 1, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS3', 6),
(39, 95, 1, '2026-08-02 16:03:00', '2036-07-30 16:03:00', 'active', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 0.00, 'lifetime', 'Enrolled in CLASS3', 6),
(40, 96, 2, '2026-08-22 16:03:00', '2026-09-21 16:03:00', 'expired', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS3', 6),
(41, 97, 3, '2026-08-17 16:03:00', '2027-08-17 16:03:00', 'active', 1, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 999.00, 'yearly', 'Enrolled in CLASS4', 7),
(42, 98, 2, '2026-09-14 16:03:00', '2026-10-14 16:03:00', 'active', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS4', 7),
(43, 99, 2, '2026-09-07 16:03:00', '2026-10-07 16:03:00', 'active', 1, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS4', 7),
(44, 100, 1, '2026-07-23 16:03:00', '2036-07-20 16:03:00', 'active', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 0.00, 'lifetime', 'Enrolled in CLASS4', 7),
(45, 101, 2, '2026-08-25 16:03:00', '2026-09-24 16:03:00', 'expired', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS4', 7),
(46, 102, 3, '2026-08-27 16:03:00', '2027-08-27 16:03:00', 'active', 1, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 999.00, 'yearly', 'Enrolled in CLASS5', 8),
(47, 103, 2, '2026-09-16 16:03:00', '2026-10-16 16:03:00', 'active', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS5', 8),
(48, 104, 2, '2026-09-11 16:03:00', '2026-10-11 16:03:00', 'active', 1, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS5', 8),
(49, 105, 1, '2026-08-07 16:03:00', '2036-08-04 16:03:00', 'active', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 0.00, 'lifetime', 'Enrolled in CLASS5', 8),
(50, 106, 2, '2026-08-22 16:03:00', '2026-09-21 16:03:00', 'expired', 0, '2026-09-26 10:33:02', '2026-09-28 11:52:22', 199.00, 'monthly', 'Enrolled in CLASS5', 8),
(51, 107, 21, '2026-09-28 11:59:55', '2026-12-27 11:59:55', 'active', 0, '2026-09-28 11:59:55', '2026-09-28 11:59:55', 199.00, 'quarterly', 'Enrolled in Class 2', 5),
(52, 107, 28, '2026-09-28 11:59:55', '2026-10-28 11:59:55', 'active', 0, '2026-09-28 11:59:55', '2026-09-28 11:59:55', 99.00, 'monthly', 'Enrolled in Class 4', 7),
(53, 108, 21, '2026-09-28 12:13:52', '2026-12-27 12:13:52', 'active', 0, '2026-09-28 12:13:52', '2026-09-28 12:13:52', 199.00, 'quarterly', 'Enrolled in Class 2', 5),
(54, 108, 28, '2026-09-28 12:13:52', '2026-10-28 12:13:52', 'active', 0, '2026-09-28 12:13:52', '2026-09-28 12:13:52', 99.00, 'monthly', 'Enrolled in Class 4', 7),
(55, 57, 2, '2026-09-29 08:23:31', '2026-10-29 08:23:31', 'active', 0, '2026-09-29 08:23:31', '2026-09-29 08:23:31', 199.00, 'monthly', 'Enrolled in Nursery', 1),
(56, 57, 2, '2026-09-29 08:23:37', '2026-10-29 08:23:37', 'active', 0, '2026-09-29 08:23:37', '2026-09-29 08:23:37', 199.00, 'monthly', 'Enrolled in Nursery', 1),
(57, 57, 9, '2026-09-29 08:34:45', '2026-12-28 08:34:45', 'active', 0, '2026-09-29 08:34:45', '2026-09-29 08:34:45', 199.00, 'quarterly', 'Enrolled in LKG', 2),
(58, 117, 2, '2026-10-31 07:35:48', '2026-11-30 07:35:48', 'active', 0, '2026-10-31 07:35:48', '2026-10-31 07:35:48', 199.00, 'monthly', 'Enrolled in Class 1', 4),
(59, 117, 21, '2026-10-31 07:36:54', '2027-01-29 07:36:54', 'active', 0, '2026-10-31 07:36:54', '2026-10-31 07:36:54', 199.00, 'quarterly', 'Enrolled in Class 2', 5),
(60, 117, 2, '2026-10-31 07:50:00', '2026-11-30 07:50:00', 'active', 0, '2026-10-31 07:50:00', '2026-10-31 07:50:00', 199.00, 'monthly', 'Enrolled in Nursery', 1);

-- --------------------------------------------------------

--
-- Table structure for table `subscription_plans`
--

CREATE TABLE `subscription_plans` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `price` decimal(10,2) NOT NULL DEFAULT 0.00,
  `currency` varchar(10) DEFAULT 'INR',
  `billing_cycle` enum('monthly','quarterly','half_yearly','yearly','lifetime') DEFAULT 'monthly',
  `duration_days` int(11) DEFAULT 30,
  `features` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`features`)),
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `class_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `subscription_plans`
--

INSERT INTO `subscription_plans` (`id`, `name`, `slug`, `price`, `currency`, `billing_cycle`, `duration_days`, `features`, `status`, `created_at`, `updated_at`, `class_id`) VALUES
(1, 'Free Starter Plan', 'free-starter', 0.00, 'INR', 'lifetime', 3650, '[\"Access to 10 free stories\", \"Access to 5 free videos\", \"Standard quality video\"]', 'active', '2026-09-24 08:46:02', '2026-09-25 07:16:49', NULL),
(2, 'Kahani Premium Monthly', 'premium-monthly', 199.00, 'INR', 'monthly', 30, '[\"Unlimited Stories & Lessons\", \"Full Nursery to Class 5 Curriculum\", \"Offline Reading Mode\", \"No Advertisements\"]', 'active', '2026-09-24 08:46:02', '2026-09-25 07:16:49', NULL),
(3, 'Kahani Superstars Yearly', 'superstars-yearly', 999.00, 'INR', 'yearly', 365, '[\"All Stories & Books\", \"All Lessons Nursery - Class 5\", \"Family Plan (Up to 4 devices)\", \"VIP Support\", \"Quiz Mastery & Badges\"]', 'active', '2026-09-24 08:46:02', '2026-09-25 07:16:49', NULL),
(4, 'Nursery - 1 Month', 'nursery-1-month', 99.00, 'INR', 'monthly', 30, '[\"Full Nursery Curriculum Access\",\"All Nursery Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 1),
(5, 'Nursery - 3 Months', 'nursery-3-months', 199.00, 'INR', 'quarterly', 90, '[\"Full Nursery Curriculum Access\",\"All Nursery Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 1),
(6, 'Nursery - 6 Months', 'nursery-6-months', 399.00, 'INR', 'half_yearly', 180, '[\"Full Nursery Curriculum Access\",\"All Nursery Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 1),
(7, 'Nursery - 1 Year', 'nursery-1-year', 999.00, 'INR', 'yearly', 365, '[\"Full Nursery Curriculum Access\",\"All Nursery Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 1),
(8, 'LKG - 1 Month', 'lkg-1-month', 99.00, 'INR', 'monthly', 30, '[\"Full LKG Curriculum Access\",\"All LKG Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 2),
(9, 'LKG - 3 Months', 'lkg-3-months', 199.00, 'INR', 'quarterly', 90, '[\"Full LKG Curriculum Access\",\"All LKG Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 2),
(10, 'LKG - 6 Months', 'lkg-6-months', 399.00, 'INR', 'half_yearly', 180, '[\"Full LKG Curriculum Access\",\"All LKG Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 2),
(11, 'LKG - 1 Year', 'lkg-1-year', 999.00, 'INR', 'yearly', 365, '[\"Full LKG Curriculum Access\",\"All LKG Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 2),
(12, 'UKG - 1 Month', 'ukg-1-month', 99.00, 'INR', 'monthly', 30, '[\"Full UKG Curriculum Access\",\"All UKG Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 3),
(13, 'UKG - 3 Months', 'ukg-3-months', 199.00, 'INR', 'quarterly', 90, '[\"Full UKG Curriculum Access\",\"All UKG Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 3),
(14, 'UKG - 6 Months', 'ukg-6-months', 399.00, 'INR', 'half_yearly', 180, '[\"Full UKG Curriculum Access\",\"All UKG Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 3),
(15, 'UKG - 1 Year', 'ukg-1-year', 999.00, 'INR', 'yearly', 365, '[\"Full UKG Curriculum Access\",\"All UKG Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 3),
(16, 'Class 1 - 1 Month', 'class1-1-month', 99.00, 'INR', 'monthly', 30, '[\"Full Class 1 Curriculum Access\",\"All Class 1 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 4),
(17, 'Class 1 - 3 Months', 'class1-3-months', 199.00, 'INR', 'quarterly', 90, '[\"Full Class 1 Curriculum Access\",\"All Class 1 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 4),
(18, 'Class 1 - 6 Months', 'class1-6-months', 399.00, 'INR', 'half_yearly', 180, '[\"Full Class 1 Curriculum Access\",\"All Class 1 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 4),
(19, 'Class 1 - 1 Year', 'class1-1-year', 999.00, 'INR', 'yearly', 365, '[\"Full Class 1 Curriculum Access\",\"All Class 1 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 4),
(20, 'Class 2 - 1 Month', 'class2-1-month', 99.00, 'INR', 'monthly', 30, '[\"Full Class 2 Curriculum Access\",\"All Class 2 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 5),
(21, 'Class 2 - 3 Months', 'class2-3-months', 199.00, 'INR', 'quarterly', 90, '[\"Full Class 2 Curriculum Access\",\"All Class 2 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 5),
(22, 'Class 2 - 6 Months', 'class2-6-months', 399.00, 'INR', 'half_yearly', 180, '[\"Full Class 2 Curriculum Access\",\"All Class 2 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 5),
(23, 'Class 2 - 1 Year', 'class2-1-year', 999.00, 'INR', 'yearly', 365, '[\"Full Class 2 Curriculum Access\",\"All Class 2 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 5),
(24, 'Class 3 - 1 Month', 'class3-1-month', 99.00, 'INR', 'monthly', 30, '[\"Full Class 3 Curriculum Access\",\"All Class 3 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 6),
(25, 'Class 3 - 3 Months', 'class3-3-months', 199.00, 'INR', 'quarterly', 90, '[\"Full Class 3 Curriculum Access\",\"All Class 3 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 6),
(26, 'Class 3 - 6 Months', 'class3-6-months', 399.00, 'INR', 'half_yearly', 180, '[\"Full Class 3 Curriculum Access\",\"All Class 3 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 6),
(27, 'Class 3 - 1 Year', 'class3-1-year', 999.00, 'INR', 'yearly', 365, '[\"Full Class 3 Curriculum Access\",\"All Class 3 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 6),
(28, 'Class 4 - 1 Month', 'class4-1-month', 99.00, 'INR', 'monthly', 30, '[\"Full Class 4 Curriculum Access\",\"All Class 4 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 7),
(29, 'Class 4 - 3 Months', 'class4-3-months', 199.00, 'INR', 'quarterly', 90, '[\"Full Class 4 Curriculum Access\",\"All Class 4 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 7),
(30, 'Class 4 - 6 Months', 'class4-6-months', 399.00, 'INR', 'half_yearly', 180, '[\"Full Class 4 Curriculum Access\",\"All Class 4 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 7),
(31, 'Class 4 - 1 Year', 'class4-1-year', 999.00, 'INR', 'yearly', 365, '[\"Full Class 4 Curriculum Access\",\"All Class 4 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 7),
(32, 'Class 5 - 1 Month', 'class5-1-month', 99.00, 'INR', 'monthly', 30, '[\"Full Class 5 Curriculum Access\",\"All Class 5 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 8),
(33, 'Class 5 - 3 Months', 'class5-3-months', 199.00, 'INR', 'quarterly', 90, '[\"Full Class 5 Curriculum Access\",\"All Class 5 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 8),
(34, 'Class 5 - 6 Months', 'class5-6-months', 399.00, 'INR', 'half_yearly', 180, '[\"Full Class 5 Curriculum Access\",\"All Class 5 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 8),
(35, 'Class 5 - 1 Year', 'class5-1-year', 999.00, 'INR', 'yearly', 365, '[\"Full Class 5 Curriculum Access\",\"All Class 5 Stories & Videos\",\"Interactive Quizzes & Games\",\"Progress Tracking & Badges\"]', 'active', '2026-09-28 11:52:22', '2026-09-28 11:52:22', 8);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `profile_image` longtext DEFAULT NULL,
  `role` enum('user','admin','superadmin') DEFAULT 'user',
  `status` enum('active','inactive') DEFAULT 'active',
  `email_verified` tinyint(1) DEFAULT 0,
  `last_login` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `role_id` int(11) DEFAULT NULL,
  `avatar` varchar(50) DEFAULT '?',
  `class_level` varchar(50) DEFAULT 'nursery',
  `parent_name` varchar(100) DEFAULT NULL,
  `parent_phone` varchar(20) DEFAULT NULL,
  `age` int(11) DEFAULT 4,
  `stars_earned` int(11) DEFAULT 0,
  `phone_verified` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `phone`, `profile_image`, `role`, `status`, `email_verified`, `last_login`, `created_at`, `updated_at`, `role_id`, `avatar`, `class_level`, `parent_name`, `parent_phone`, `age`, `stars_earned`, `phone_verified`) VALUES
(1, 'Admin User', 'admin@kahaniland.com', '$2b$10$cVtip3YBLgJNajqy/6xjve7PNRs9e7u3c7pVamJcrGB2korOn3lnW', '+91 9876543210', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'admin', 'active', 1, '2026-09-29 13:18:08', '2026-07-24 17:27:14', '2026-12-11 07:42:50', 2, '🐼', 'nursery', 'Rahul Sharma', '9876543210', 4, 115, 0),
(15, 'Super Admin', 'superadmin@kahaniland.com', '$2b$10$7EqJtq98hPqEX7fNZaFWoOHi8G6LQkWf5E4m4M4qM9M4wJ5P4K7Xe', '+91 9876543211', NULL, 'superadmin', 'active', 1, '2026-09-26 12:13:36', '2026-07-24 18:20:58', '2026-09-26 08:43:36', 1, '🐼', 'nursery', 'Pooja Gupta', '9876543211', 4, 28, 0),
(16, 'Chandani Kumari', 'chandani@gmail.com', '$2b$10$7EqJtq98hPqEX7fNZaFWoOHi8G6LQkWf5E4m4M4qM9M4wJ5P4K7Xe', '9876543212', NULL, 'user', 'active', 1, '2026-07-24 23:50:58', '2026-07-24 18:20:58', '2026-09-24 08:46:02', 3, '🐼', 'nursery', 'Karan Patel', '9876543212', 4, 42, 0),
(17, 'Rahul Sharma', 'rahul@gmail.com', '$2b$10$7EqJtq98hPqEX7fNZaFWoOHi8G6LQkWf5E4m4M4qM9M4wJ5P4K7Xe', '9876543213', NULL, 'user', 'active', 0, NULL, '2026-07-24 18:20:58', '2026-09-24 08:46:02', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(18, 'Priya Singh', 'priya@gmail.com', '$2b$10$7EqJtq98hPqEX7fNZaFWoOHi8G6LQkWf5E4m4M4qM9M4wJ5P4K7Xe', '9876543214', NULL, 'user', 'active', 1, '2026-07-24 23:50:58', '2026-07-24 18:20:58', '2026-09-24 08:46:02', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(19, 'Chandani Kumari', 'kumarichandanipali@gmail.com', '$2b$10$1PuDlTi7TuZrXSR0AJh0vOHvHbbI7c0ZI.zvOAYtAsaUvBiAY6c4O', '2341526738', NULL, 'user', 'active', 0, NULL, '2026-07-24 19:01:42', '2026-09-24 08:46:02', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(20, 'akriti', 'akriti@gmail.com', '$2b$10$SbAF6uQuM29QdxtZJMxAlue0NCSXyGWvwj0d7hCr/rhyEFlTpv1Vm', '1234567890', NULL, 'user', 'active', 0, NULL, '2026-07-27 11:25:58', '2026-09-24 08:46:02', 3, '🐼', 'nursery', 'Parent', '1234567890', 4, 0, 0),
(23, 'Aarav Sharma', 'aarav.sharma@example.com', '$2b$10$ynBPBPoj4c.P.qreE0ZVXOC/nrXAMvkg34rhAE796BF5IG7nDVflK', '+91 9811122334', NULL, 'user', 'active', 1, '2026-09-26 11:13:36', '2026-09-26 08:43:36', '2026-10-30 11:02:06', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(24, 'Diya Patel', 'diya.patel@example.com', '$2b$10$ynBPBPoj4c.P.qreE0ZVXOC/nrXAMvkg34rhAE796BF5IG7nDVflK', '+91 9822233445', NULL, 'user', 'active', 1, '2026-09-26 09:13:36', '2026-09-25 08:43:36', '2026-09-26 08:43:36', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(25, 'Rohan Gupta', 'rohan.gupta@example.com', '$2b$10$ynBPBPoj4c.P.qreE0ZVXOC/nrXAMvkg34rhAE796BF5IG7nDVflK', '+91 9833344556', NULL, 'user', 'active', 1, '2026-09-26 02:13:36', '2026-09-24 08:43:36', '2026-09-26 08:43:36', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(26, 'Ananya Roy', 'ananya.roy@example.com', '$2b$10$ynBPBPoj4c.P.qreE0ZVXOC/nrXAMvkg34rhAE796BF5IG7nDVflK', '+91 9844455667', NULL, 'admin', 'active', 1, '2026-09-26 08:13:36', '2026-09-23 08:43:36', '2026-09-26 08:43:36', 2, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(27, 'Kavita Iyer', 'kavita.iyer@example.com', '$2b$10$ynBPBPoj4c.P.qreE0ZVXOC/nrXAMvkg34rhAE796BF5IG7nDVflK', '+91 9855566778', NULL, 'user', 'active', 1, '2026-09-24 14:13:36', '2026-09-22 08:43:36', '2026-09-26 08:43:36', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(28, 'Vikram Malhotra', 'vikram.m@example.com', '$2b$10$ynBPBPoj4c.P.qreE0ZVXOC/nrXAMvkg34rhAE796BF5IG7nDVflK', '+91 9866677889', NULL, 'user', 'active', 1, '2026-09-23 14:13:36', '2026-09-21 08:43:36', '2026-09-26 08:43:36', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(29, 'Siddharth Verma', 'siddharth.v@example.com', '$2b$10$ynBPBPoj4c.P.qreE0ZVXOC/nrXAMvkg34rhAE796BF5IG7nDVflK', '+91 9877788990', NULL, 'user', 'inactive', 0, NULL, '2026-09-20 08:43:36', '2026-09-26 08:43:36', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(30, 'Meera Nambiar', 'meera.n@example.com', '$2b$10$ynBPBPoj4c.P.qreE0ZVXOC/nrXAMvkg34rhAE796BF5IG7nDVflK', '+91 9888899001', NULL, 'user', 'active', 1, NULL, '2026-09-24 08:43:36', '2026-09-26 08:43:36', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(31, 'Sunita Joshi', 'sunita.joshi@example.com', '$2b$10$ynBPBPoj4c.P.qreE0ZVXOC/nrXAMvkg34rhAE796BF5IG7nDVflK', '+91 9899900112', NULL, 'user', 'inactive', 0, NULL, '2026-09-12 08:43:36', '2026-09-26 08:43:36', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(32, 'Rahul Sen', 'rahul.sen@example.com', '$2b$10$ynBPBPoj4c.P.qreE0ZVXOC/nrXAMvkg34rhAE796BF5IG7nDVflK', '+91 9812345678', NULL, 'user', 'active', 1, '2026-09-25 14:13:36', '2026-09-25 08:43:36', '2026-09-26 08:43:36', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(33, 'Chandani Kumari', 'kumarichandani@gmail.com', '$2b$10$Ir8/ci0QD5rqNIWCTXf/c.ZHR7SJouvjx5rm2uJ2jFBwGzITPJKYa', '07987053391', NULL, 'user', 'active', 0, '2026-09-29 13:16:09', '2026-09-11 09:38:23', '2026-09-29 07:46:09', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(35, 'Test User', 'testuser@example.com', '$2b$10$ctqE9WaYlIq8FBVOD3xB2O0K4y99pXtOvvbyIFUw7N2lMtaTq419O', '9876543210', NULL, 'user', 'active', 0, NULL, '2026-09-11 10:13:18', '2026-09-24 08:46:02', 3, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(54, 'Rohan Sharma', 'student_9876543219@kahaniland.com', '$2b$10$XYDRDaBRYFNRxqlVs5pWUuqdXRVsJFjvTNvurJxm5RyaWLFCAh4Dm', '9876543219', NULL, 'user', 'active', 0, NULL, '2026-09-24 08:46:02', '2026-09-24 08:46:02', NULL, 'kid_avatar_1.png', 'class1', 'Anita Sharma', NULL, 6, 0, 0),
(55, 'Aarav Kumar', 'student_5773973756@kahaniland.com', '$2b$10$B05kY0daYulP2i64mdKUyu9/TEi/GM/fjI8fWcP1FKjwLsvP8sR..', '5773973756', NULL, 'user', 'active', 0, NULL, '2026-09-24 08:46:02', '2026-09-24 08:46:02', NULL, '🦁', 'ukg', NULL, '5773973756', 4, 0, 0),
(56, 'Aarav Sharma', 'mobileteststudent@kahaniland.com', '$2b$10$SW1AF48/H6toVuaiMTpRz.iK42GxqDkPPRYiO8/dSHWVVBd89PRgW', '9998887776', NULL, 'user', 'active', 0, NULL, '2026-09-24 08:46:02', '2026-09-24 08:46:02', NULL, '🚀', 'nursery', 'Rohit Sharma', '9998887776', 4, 50, 0),
(57, 'Akriti', 'kam@gmail.com', '$2b$10$rmzOkPsrTlHwt25IDgj6qOe/wzXGcJ6p1SgrZvhZB2xSwmuzfPZjK', '7584213495', NULL, 'user', 'active', 0, '2026-10-30 13:36:19', '2026-09-24 08:46:02', '2026-10-30 08:06:19', NULL, '🐼', 'nursery', 'Ch', '7584213495', 4, 0, 0),
(72, 'Ananya Joshi', 'ananya.lkg@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810100001', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:00', '2026-09-26 10:33:00', NULL, 'avatar_girl_1', 'lkg', 'Sunil Joshi', '9810100002', 4, 65, 0),
(73, 'Kabir Verma', 'kabir.lkg@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810100003', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:00', '2026-09-26 10:33:00', NULL, 'avatar_boy_1', 'lkg', 'Amit Verma', '9810100004', 4, 45, 0),
(74, 'Ishaan Nair', 'ishaan.lkg@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810100005', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:00', '2026-09-26 10:33:00', NULL, 'avatar_boy_2', 'lkg', 'Ramesh Nair', '9810100006', 5, 80, 0),
(75, 'Saanvi Rao', 'saanvi.lkg@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810100007', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:00', '2026-09-26 10:33:00', NULL, 'avatar_girl_2', 'lkg', 'Kiran Rao', '9810100008', 4, 50, 0),
(76, 'Reyansh Gupta', 'reyansh.lkg@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810100009', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:00', '2026-09-26 10:33:00', NULL, 'avatar_boy_3', 'lkg', 'Vivek Gupta', '9810100010', 4, 30, 0),
(77, 'Advait Menon', 'advait.ukg@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810200001', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:00', '2026-09-26 10:33:00', NULL, 'avatar_boy_1', 'ukg', 'Girish Menon', '9810200002', 5, 90, 0),
(78, 'Kiara Sen', 'kiara.ukg@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810200003', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:01', '2026-09-26 10:33:01', NULL, 'avatar_girl_1', 'ukg', 'Arun Sen', '9810200004', 5, 75, 0),
(79, 'Vivaan Bhatia', 'vivaan.ukg@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810200005', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:01', '2026-09-26 10:33:01', NULL, 'avatar_boy_2', 'ukg', 'Sanjay Bhatia', '9810200006', 6, 110, 0),
(80, 'Anvi Saxena', 'anvi.ukg@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810200007', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:01', '2026-09-26 10:33:01', NULL, 'avatar_girl_2', 'ukg', 'Deepak Saxena', '9810200008', 5, 40, 0),
(81, 'Devansh Pillai', 'devansh.ukg@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810200009', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:01', '2026-09-26 10:33:01', NULL, 'avatar_boy_3', 'ukg', 'Suresh Pillai', '9810200010', 6, 60, 0),
(82, 'Aaradhya Das', 'aaradhya.c1@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810300001', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:01', '2026-09-26 10:33:01', NULL, 'avatar_girl_1', 'class1', 'Pradip Das', '9810300002', 6, 120, 0),
(83, 'Vihaan Kapoor', 'vihaan.c1@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810300003', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:01', '2026-09-26 10:33:01', NULL, 'avatar_boy_1', 'class1', 'Rajesh Kapoor', '9810300004', 6, 85, 0),
(84, 'Myra Kulkarni', 'myra.c1@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810300005', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:01', '2026-09-26 10:33:01', NULL, 'avatar_girl_2', 'class1', 'Anil Kulkarni', '9810300006', 7, 95, 0),
(85, 'Atharv Singhania', 'atharv.c1@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810300007', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:01', '2026-09-26 10:33:01', NULL, 'avatar_boy_2', 'class1', 'Mohit Singhania', '9810300008', 6, 55, 0),
(86, 'Prisha Chawla', 'prisha.c1@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810300009', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_girl_3', 'class1', 'Tarun Chawla', '9810300010', 6, 70, 0),
(87, 'Dhruv Mehrotra', 'dhruv.c2@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810400001', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_boy_1', 'class2', 'Sanjay Mehrotra', '9810400002', 7, 130, 0),
(88, 'Shanaya Reddy', 'shanaya.c2@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810400003', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_girl_1', 'class2', 'Venkat Reddy', '9810400004', 7, 105, 0),
(89, 'Yuvaan Ghosh', 'yuvaan.c2@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810400005', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_boy_2', 'class2', 'Subhash Ghosh', '9810400006', 8, 90, 0),
(90, 'Tara Bansal', 'tara.c2@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810400007', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_girl_2', 'class2', 'Naveen Bansal', '9810400008', 7, 65, 0),
(91, 'Ayaan Siddiqui', 'ayaan.c2@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810400009', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_boy_3', 'class2', 'Farhan Siddiqui', '9810400010', 7, 75, 0),
(92, 'Samarth Jain', 'samarth.c3@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810500001', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_boy_1', 'class3', 'Pankaj Jain', '9810500002', 8, 140, 0),
(93, 'Anika Deshmukh', 'anika.c3@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810500003', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_girl_1', 'class3', 'Nitin Deshmukh', '9810500004', 8, 115, 0),
(94, 'Krishav Rawat', 'krishav.c3@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810500005', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_boy_2', 'class3', 'Manoj Rawat', '9810500006', 9, 95, 0),
(95, 'Navya Mishra', 'navya.c3@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810500007', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_girl_2', 'class3', 'Alok Mishra', '9810500008', 8, 70, 0),
(96, 'Shaurya Tripathi', 'shaurya.c3@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810500009', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_boy_3', 'class3', 'Dinesh Tripathi', '9810500010', 8, 80, 0),
(97, 'Riddhi Agrawal', 'riddhi.c4@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810600001', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_girl_1', 'class4', 'Ashok Agrawal', '9810600002', 9, 155, 0),
(98, 'Vedant Tiwari', 'vedant.c4@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810600003', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_boy_1', 'class4', 'Hemant Tiwari', '9810600004', 9, 125, 0),
(99, 'Trisha Bhatt', 'trisha.c4@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810600005', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_girl_2', 'class4', 'Girish Bhatt', '9810600006', 10, 100, 0),
(100, 'Arnav Meena', 'arnav.c4@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810600007', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_boy_2', 'class4', 'Jagdish Meena', '9810600008', 9, 75, 0),
(101, 'Ishita Goswami', 'ishita.c4@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810600009', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_girl_3', 'class4', 'Bhaskar Goswami', '9810600010', 9, 85, 0),
(102, 'Kabeer Roy', 'kabeer.c5@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810700001', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_boy_1', 'class5', 'Sourav Roy', '9810700002', 10, 175, 0),
(103, 'Tanya Mathur', 'tanya.c5@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810700003', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_girl_1', 'class5', 'Pramod Mathur', '9810700004', 10, 140, 0),
(104, 'Siddhant Bose', 'siddhant.c5@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810700005', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_boy_2', 'class5', 'Aniruddha Bose', '9810700006', 11, 120, 0),
(105, 'Avani Saxena', 'avani.c5@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810700007', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_girl_2', 'class5', 'Sunil Saxena', '9810700008', 10, 85, 0),
(106, 'Pranav Hegde', 'pranav.c5@kahaniland.com', '$2b$10$2IzrA8zyk3eAQXN53a7sCOwl2OzN.MSQcLh7ZuBpJNn3j/Gf86umm', '9810700009', NULL, 'user', 'active', 0, NULL, '2026-09-26 10:33:02', '2026-09-26 10:33:02', NULL, 'avatar_boy_3', 'class5', 'Raghav Hegde', '9810700010', 10, 95, 0),
(107, 'Integration Tester', 'test_runner_1790596795368@kahaniland.com', '$2b$10$rGlBjjQrFn2Tl34XYpwcyOuLZtiHPerDuOrYTSDQBo9ry6RvWpt8u', '9988776655', NULL, 'user', 'active', 0, '2026-09-28 17:29:55', '2026-09-28 11:59:55', '2026-09-28 11:59:55', NULL, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(108, 'Integration Tester', 'test_runner_1790597632214@kahaniland.com', '$2b$10$kz0NtqK4c.lvKf2ap04zeOh.tV1Y3u.Kkul3AgDFiXVaG8VX5QMBa', '9988776655', NULL, 'user', 'active', 0, '2026-09-28 17:43:52', '2026-09-28 12:13:52', '2026-09-28 12:13:52', NULL, '🐼', 'nursery', NULL, NULL, 4, 0, 0),
(113, 'Chandani', 'chandani1@gmail.com', '$2b$10$i3wiU/zJYTvn7ePdhClxaegW2t7kLYlOGOQwAVrB56ZprXfEKVKfK', '7894561230', NULL, 'user', 'active', 0, '2026-12-11 14:05:06', '2026-10-30 07:17:20', '2026-12-11 08:35:06', NULL, '🦁', 'nursery', 'Chani', '7894561230', 4, 0, 0),
(114, 'Akriti Kumari', 'akritikumariies76@gmail.com', '$2b$10$Ww.pvjGR1b.aH.g/tlOOeunXGAGZms4Na9IUqyFvlZDgCBoj4Dw76', '7320920764', NULL, 'user', 'active', 0, '2026-10-31 13:37:33', '2026-10-30 09:31:16', '2026-10-31 08:07:33', NULL, '🦁', 'nursery', 'Sss', '7320920764', 4, 0, 0),
(117, 'Mintu', 'mkmintukumari.0987@gmail.com', '$2b$10$y3SgcGcjd/SnW0yoCJzhUeSjC55dX3VYry/49elhXLqRzxBF0iVna', '9341084631', NULL, 'user', 'active', 0, '2026-10-31 13:10:51', '2026-10-30 10:55:52', '2026-10-31 07:40:51', NULL, '🦁', 'lkg', 'Jaya', '9341084631', 4, 0, 0);

-- --------------------------------------------------------

--
-- Table structure for table `user_activity_logs`
--

CREATE TABLE `user_activity_logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `details` text DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_activity_logs`
--

INSERT INTO `user_activity_logs` (`id`, `user_id`, `action`, `details`, `ip_address`, `created_at`) VALUES
(1, 107, 'REGISTER', '{\"name\":\"Integration Tester\",\"email\":\"test_runner_1790596795368@kahaniland.com\",\"role\":\"user\"}', '::ffff:127.0.0.1', '2026-09-28 11:59:55'),
(2, 107, 'LOGIN_FAILED', '{\"email\":\"test_runner_1790596795368@kahaniland.com\",\"reason\":\"Invalid password\"}', '::ffff:127.0.0.1', '2026-09-28 11:59:55'),
(3, 107, 'LOGIN', '{\"email\":\"test_runner_1790596795368@kahaniland.com\",\"role\":\"user\",\"platform\":\"web\"}', '::ffff:127.0.0.1', '2026-09-28 11:59:55'),
(4, 107, 'PAYMENT_INITIATED', '{\"orderId\":\"ORD_1790596795883_590\",\"amount\":\"199.00\",\"classId\":5,\"planId\":21,\"paymentMethod\":\"UPI\"}', '::ffff:127.0.0.1', '2026-09-28 11:59:55'),
(5, 107, 'PAYMENT_SUCCESS', '{\"paymentId\":\"PAY_1790596795883_3692\",\"orderId\":\"ORD_1790596795883_590\",\"amount\":\"199.00\",\"classId\":5,\"paymentMethod\":\"UPI\"}', '::ffff:127.0.0.1', '2026-09-28 11:59:55'),
(6, 107, 'SUBSCRIPTION_ACTIVATED', '{\"subscriptionId\":51,\"classId\":5,\"className\":\"Class 2\",\"startDate\":{},\"endDate\":{}}', '::ffff:127.0.0.1', '2026-09-28 11:59:55'),
(7, 107, 'SUBSCRIPTION_PURCHASE', '{\"subscriptionId\":51,\"classId\":5,\"className\":\"Class 2\",\"planName\":\"Class 2 - 3 Months\",\"amount\":\"199.00\"}', '::ffff:127.0.0.1', '2026-09-28 11:59:55'),
(8, 107, 'PAYMENT_INITIATED', '{\"orderId\":\"ORD_1790596795961_8811\",\"amount\":\"99.00\",\"classId\":7,\"planId\":28,\"paymentMethod\":\"Card\"}', '::ffff:127.0.0.1', '2026-09-28 11:59:55'),
(9, 107, 'PAYMENT_SUCCESS', '{\"paymentId\":\"PAY_1790596795961_7626\",\"orderId\":\"ORD_1790596795961_8811\",\"amount\":\"99.00\",\"classId\":7,\"paymentMethod\":\"Card\"}', '::ffff:127.0.0.1', '2026-09-28 11:59:55'),
(10, 107, 'SUBSCRIPTION_PURCHASE', '{\"subscriptionId\":52,\"classId\":7,\"className\":\"Class 4\",\"planName\":\"Class 4 - 1 Month\",\"amount\":\"99.00\"}', '::ffff:127.0.0.1', '2026-09-28 11:59:55'),
(11, 107, 'SUBSCRIPTION_ACTIVATED', '{\"subscriptionId\":52,\"classId\":7,\"className\":\"Class 4\",\"startDate\":{},\"endDate\":{}}', '::ffff:127.0.0.1', '2026-09-28 11:59:55'),
(12, 107, 'LOGOUT', '{\"email\":\"test_runner_1790596795368@kahaniland.com\"}', '::ffff:127.0.0.1', '2026-09-28 11:59:55'),
(13, 108, 'REGISTER', '{\"name\":\"Integration Tester\",\"email\":\"test_runner_1790597632214@kahaniland.com\",\"role\":\"user\"}', '::ffff:127.0.0.1', '2026-09-28 12:13:52'),
(14, 108, 'LOGIN_FAILED', '{\"email\":\"test_runner_1790597632214@kahaniland.com\",\"reason\":\"Invalid password\"}', '::ffff:127.0.0.1', '2026-09-28 12:13:52'),
(15, 108, 'LOGIN', '{\"email\":\"test_runner_1790597632214@kahaniland.com\",\"role\":\"user\",\"platform\":\"web\"}', '::ffff:127.0.0.1', '2026-09-28 12:13:52'),
(16, 108, 'PAYMENT_INITIATED', '{\"orderId\":\"ORD_1790597632693_4036\",\"amount\":\"199.00\",\"classId\":5,\"planId\":21,\"paymentMethod\":\"UPI\"}', '::ffff:127.0.0.1', '2026-09-28 12:13:52'),
(17, 108, 'PAYMENT_SUCCESS', '{\"paymentId\":\"PAY_1790597632693_7921\",\"orderId\":\"ORD_1790597632693_4036\",\"amount\":\"199.00\",\"classId\":5,\"paymentMethod\":\"UPI\"}', '::ffff:127.0.0.1', '2026-09-28 12:13:52'),
(18, 108, 'SUBSCRIPTION_PURCHASE', '{\"subscriptionId\":53,\"classId\":5,\"className\":\"Class 2\",\"planName\":\"Class 2 - 3 Months\",\"amount\":\"199.00\"}', '::ffff:127.0.0.1', '2026-09-28 12:13:52'),
(19, 108, 'SUBSCRIPTION_ACTIVATED', '{\"subscriptionId\":53,\"classId\":5,\"className\":\"Class 2\",\"startDate\":{},\"endDate\":{}}', '::ffff:127.0.0.1', '2026-09-28 12:13:52'),
(20, 108, 'PAYMENT_INITIATED', '{\"orderId\":\"ORD_1790597632759_5887\",\"amount\":\"99.00\",\"classId\":7,\"planId\":28,\"paymentMethod\":\"Card\"}', '::ffff:127.0.0.1', '2026-09-28 12:13:52'),
(21, 108, 'SUBSCRIPTION_PURCHASE', '{\"subscriptionId\":54,\"classId\":7,\"className\":\"Class 4\",\"planName\":\"Class 4 - 1 Month\",\"amount\":\"99.00\"}', '::ffff:127.0.0.1', '2026-09-28 12:13:52'),
(22, 108, 'PAYMENT_SUCCESS', '{\"paymentId\":\"PAY_1790597632759_8749\",\"orderId\":\"ORD_1790597632759_5887\",\"amount\":\"99.00\",\"classId\":7,\"paymentMethod\":\"Card\"}', '::ffff:127.0.0.1', '2026-09-28 12:13:52'),
(23, 108, 'SUBSCRIPTION_ACTIVATED', '{\"subscriptionId\":54,\"classId\":7,\"className\":\"Class 4\",\"startDate\":{},\"endDate\":{}}', '::ffff:127.0.0.1', '2026-09-28 12:13:52'),
(24, 108, 'LOGOUT', '{\"email\":\"test_runner_1790597632214@kahaniland.com\"}', '::ffff:127.0.0.1', '2026-09-28 12:13:52'),
(25, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '::1', '2026-09-29 05:14:32'),
(26, 1, 'VIDEO_CREATE', '{\"videoId\":15,\"title\":\" चिंकू खरगोश और धीरे चलने वाला कछुआ 🐰🐢 | मज़ेदार हिंदी कहानी | Kids Moral Story | KahaniLand\",\"class_id\":null}', '::1', '2026-09-29 05:34:03'),
(27, 1, 'VIDEO_CREATE', '{\"videoId\":16,\"title\":\" छोटी परी और पानी की कीमत 💧🧚 | पानी की बचत की सीख | बच्चों की मजेदार कहानी | KahaniLand\",\"class_id\":null}', '::1', '2026-09-29 05:35:38'),
(28, 1, 'LOGOUT', '{\"email\":\"admin@kahaniland.com\"}', '::1', '2026-09-29 06:36:52'),
(29, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '::1', '2026-09-29 06:37:07'),
(30, 1, 'LOGOUT', '{\"email\":\"admin@kahaniland.com\"}', '::1', '2026-09-29 07:45:56'),
(31, 33, 'LOGIN', '{\"email\":\"kumarichandani@gmail.com\",\"role\":\"user\",\"platform\":\"web\"}', '::1', '2026-09-29 07:46:09'),
(32, 33, 'LOGOUT', '{\"email\":\"kumarichandani@gmail.com\"}', '::1', '2026-09-29 07:47:40'),
(33, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '::1', '2026-09-29 07:48:08'),
(34, 57, 'PAYMENT_INITIATED', '{\"orderId\":\"ORD_1790670211469_6412\",\"amount\":\"199.00\",\"classId\":1,\"planId\":2,\"paymentMethod\":\"UPI\"}', '::ffff:192.168.1.24', '2026-09-29 08:23:31'),
(35, 57, 'SUBSCRIPTION_PURCHASE', '{\"subscriptionId\":55,\"classId\":1,\"className\":\"Nursery\",\"planName\":\"Kahani Premium Monthly\",\"amount\":\"199.00\"}', '::ffff:192.168.1.24', '2026-09-29 08:23:31'),
(36, 57, 'SUBSCRIPTION_ACTIVATED', '{\"subscriptionId\":55,\"classId\":1,\"className\":\"Nursery\",\"startDate\":{},\"endDate\":{}}', '::ffff:192.168.1.24', '2026-09-29 08:23:31'),
(37, 57, 'PAYMENT_SUCCESS', '{\"paymentId\":\"PAY_1790670211470_2809\",\"orderId\":\"ORD_1790670211469_6412\",\"amount\":\"199.00\",\"classId\":1,\"paymentMethod\":\"UPI\"}', '::ffff:192.168.1.24', '2026-09-29 08:23:31'),
(38, 57, 'PAYMENT_INITIATED', '{\"orderId\":\"ORD_1790670217010_2651\",\"amount\":\"199.00\",\"classId\":1,\"planId\":2,\"paymentMethod\":\"CARD\"}', '::ffff:192.168.1.24', '2026-09-29 08:23:37'),
(39, 57, 'PAYMENT_SUCCESS', '{\"paymentId\":\"PAY_1790670217010_6216\",\"orderId\":\"ORD_1790670217010_2651\",\"amount\":\"199.00\",\"classId\":1,\"paymentMethod\":\"CARD\"}', '::ffff:192.168.1.24', '2026-09-29 08:23:37'),
(40, 57, 'SUBSCRIPTION_ACTIVATED', '{\"subscriptionId\":56,\"classId\":1,\"className\":\"Nursery\",\"startDate\":{},\"endDate\":{}}', '::ffff:192.168.1.24', '2026-09-29 08:23:37'),
(41, 57, 'SUBSCRIPTION_PURCHASE', '{\"subscriptionId\":56,\"classId\":1,\"className\":\"Nursery\",\"planName\":\"Kahani Premium Monthly\",\"amount\":\"199.00\"}', '::ffff:192.168.1.24', '2026-09-29 08:23:37'),
(42, 57, 'PAYMENT_INITIATED', '{\"orderId\":\"ORD_1790670885860_5164\",\"amount\":\"199.00\",\"classId\":2,\"planId\":9,\"paymentMethod\":\"UPI\"}', '::ffff:192.168.1.19', '2026-09-29 08:34:45'),
(43, 57, 'PAYMENT_SUCCESS', '{\"paymentId\":\"PAY_1790670885861_749\",\"orderId\":\"ORD_1790670885860_5164\",\"amount\":\"199.00\",\"classId\":2,\"paymentMethod\":\"UPI\"}', '::ffff:192.168.1.19', '2026-09-29 08:34:45'),
(44, 57, 'SUBSCRIPTION_ACTIVATED', '{\"subscriptionId\":57,\"classId\":2,\"className\":\"LKG\",\"startDate\":{},\"endDate\":{}}', '::ffff:192.168.1.19', '2026-09-29 08:34:45'),
(45, 57, 'SUBSCRIPTION_PURCHASE', '{\"subscriptionId\":57,\"classId\":2,\"className\":\"LKG\",\"planName\":\"LKG - 3 Months\",\"amount\":\"199.00\"}', '::ffff:192.168.1.19', '2026-09-29 08:34:45'),
(46, 109, 'REGISTER', '{\"name\":\"Local Dev Tester\",\"email\":\"test_local_1793342337469@example.com\",\"role\":\"user\"}', '127.0.0.1', '2026-10-30 06:38:58'),
(47, 109, 'LOGIN', '{\"email\":\"test_local_1793342337469@example.com\",\"role\":\"user\",\"platform\":\"web\"}', '127.0.0.1', '2026-10-30 06:38:58'),
(48, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '127.0.0.1', '2026-10-30 06:38:58'),
(49, 111, 'REGISTER', '{\"name\":\"Local Dev Tester\",\"email\":\"test_local_1793342370667@example.com\",\"role\":\"user\"}', '127.0.0.1', '2026-10-30 06:39:30'),
(50, 111, 'LOGIN', '{\"email\":\"test_local_1793342370667@example.com\",\"role\":\"user\",\"platform\":\"web\"}', '127.0.0.1', '2026-10-30 06:39:30'),
(51, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '127.0.0.1', '2026-10-30 06:39:31'),
(52, 1, 'LOGIN_FAILED', '{\"email\":\"admin@kahaniland.com\",\"reason\":\"Invalid password\"}', '127.0.0.1', '2026-10-30 10:26:19'),
(53, 115, 'REGISTER', '{\"name\":\"Local Test User\",\"email\":\"test_user_1793356530428@testlocal.com\",\"role\":\"user\"}', '127.0.0.1', '2026-10-30 10:35:30'),
(54, 115, 'LOGIN', '{\"email\":\"test_user_1793356530428@testlocal.com\",\"role\":\"user\",\"platform\":\"web\"}', '127.0.0.1', '2026-10-30 10:35:30'),
(55, 116, 'REGISTER', '{\"name\":\"Local Test User\",\"email\":\"test_user_1793357065078@testlocal.com\",\"role\":\"user\"}', '127.0.0.1', '2026-10-30 10:44:25'),
(56, 116, 'LOGIN', '{\"email\":\"test_user_1793357065078@testlocal.com\",\"role\":\"user\",\"platform\":\"web\"}', '127.0.0.1', '2026-10-30 10:44:25'),
(57, NULL, 'LOGIN_FAILED', '{\"identifier\":\"admin@kahanilnd.com\",\"reason\":\"User not found\"}', NULL, '2026-10-30 10:48:40'),
(58, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '127.0.0.1', '2026-10-30 10:51:01'),
(59, 23, 'LOGIN', '{\"email\":\"aarav.sharma@example.com\",\"role\":\"user\",\"platform\":\"web\"}', '127.0.0.1', '2026-10-30 10:52:25'),
(60, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '127.0.0.1', '2026-10-30 11:02:05'),
(61, 23, 'LOGIN', '{\"email\":\"aarav.sharma@example.com\",\"role\":\"user\",\"platform\":\"web\"}', '127.0.0.1', '2026-10-30 11:02:06'),
(62, 118, 'REGISTER', '{\"name\":\"Registration Test User\",\"email\":\"reg_test_1793358126074@example.com\",\"role\":\"user\"}', '127.0.0.1', '2026-10-30 11:02:06'),
(63, 118, 'LOGIN', '{\"email\":\"reg_test_1793358126074@example.com\",\"role\":\"user\",\"platform\":\"web\"}', '127.0.0.1', '2026-10-30 11:02:06'),
(64, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '127.0.0.1', '2026-10-30 11:07:32'),
(65, 1, 'LOGOUT', '{\"email\":\"admin@kahaniland.com\"}', '127.0.0.1', '2026-10-30 11:28:29'),
(66, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '127.0.0.1', '2026-10-31 07:20:46'),
(67, 117, 'PAYMENT_INITIATED', '{\"orderId\":\"ORD_1793432148221_8922\",\"amount\":\"199.00\",\"classId\":4,\"planId\":2,\"paymentMethod\":\"UPI\"}', '192.168.1.3', '2026-10-31 07:35:48'),
(68, 117, 'PAYMENT_SUCCESS', '{\"paymentId\":\"PAY_1793432148222_4777\",\"orderId\":\"ORD_1793432148221_8922\",\"amount\":\"199.00\",\"classId\":4,\"paymentMethod\":\"UPI\"}', '192.168.1.3', '2026-10-31 07:35:48'),
(69, 117, 'SUBSCRIPTION_ACTIVATED', '{\"subscriptionId\":58,\"classId\":4,\"className\":\"Class 1\",\"startDate\":{},\"endDate\":{}}', '192.168.1.3', '2026-10-31 07:35:48'),
(70, 117, 'SUBSCRIPTION_PURCHASE', '{\"subscriptionId\":58,\"classId\":4,\"className\":\"Class 1\",\"planName\":\"Kahani Premium Monthly\",\"amount\":\"199.00\"}', '192.168.1.3', '2026-10-31 07:35:48'),
(71, 117, 'PAYMENT_INITIATED', '{\"orderId\":\"ORD_1793432214697_8454\",\"amount\":\"199.00\",\"classId\":5,\"planId\":21,\"paymentMethod\":\"NETBANKING\"}', '192.168.1.3', '2026-10-31 07:36:54'),
(72, 117, 'PAYMENT_SUCCESS', '{\"paymentId\":\"PAY_1793432214701_2503\",\"orderId\":\"ORD_1793432214697_8454\",\"amount\":\"199.00\",\"classId\":5,\"paymentMethod\":\"NETBANKING\"}', '192.168.1.3', '2026-10-31 07:36:54'),
(73, 117, 'SUBSCRIPTION_ACTIVATED', '{\"subscriptionId\":59,\"classId\":5,\"className\":\"Class 2\",\"startDate\":{},\"endDate\":{}}', '192.168.1.3', '2026-10-31 07:36:54'),
(74, 117, 'SUBSCRIPTION_PURCHASE', '{\"subscriptionId\":59,\"classId\":5,\"className\":\"Class 2\",\"planName\":\"Class 2 - 3 Months\",\"amount\":\"199.00\"}', '192.168.1.3', '2026-10-31 07:36:54'),
(75, 117, 'PAYMENT_INITIATED', '{\"orderId\":\"ORD_1793433000377_4389\",\"amount\":\"199.00\",\"classId\":1,\"planId\":2,\"paymentMethod\":\"NETBANKING\"}', '192.168.1.3', '2026-10-31 07:50:00'),
(76, 117, 'PAYMENT_SUCCESS', '{\"paymentId\":\"PAY_1793433000379_7243\",\"orderId\":\"ORD_1793433000377_4389\",\"amount\":\"199.00\",\"classId\":1,\"paymentMethod\":\"NETBANKING\"}', '192.168.1.3', '2026-10-31 07:50:00'),
(77, 117, 'SUBSCRIPTION_ACTIVATED', '{\"subscriptionId\":60,\"classId\":1,\"className\":\"Nursery\",\"startDate\":{},\"endDate\":{}}', '192.168.1.3', '2026-10-31 07:50:00'),
(78, 117, 'SUBSCRIPTION_PURCHASE', '{\"subscriptionId\":60,\"classId\":1,\"className\":\"Nursery\",\"planName\":\"Kahani Premium Monthly\",\"amount\":\"199.00\"}', '192.168.1.3', '2026-10-31 07:50:00'),
(79, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '127.0.0.1', '2026-12-10 07:46:39'),
(80, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '127.0.0.1', '2026-12-10 08:11:29'),
(81, 1, 'VIDEO_ADMIN_CONTROLS_UPDATE', '{\"videoId\":\"3\",\"is_visible\":false}', '127.0.0.1', '2026-12-10 08:11:48'),
(82, 1, 'VIDEO_ADMIN_CONTROLS_UPDATE', '{\"videoId\":\"3\",\"is_visible\":true}', '127.0.0.1', '2026-12-10 08:11:55'),
(83, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', NULL, '2026-12-10 09:46:42'),
(84, NULL, 'LOGIN_FAILED', '{\"identifier\":\"admin@kahanniland.com\",\"reason\":\"User not found\"}', '127.0.0.1', '2026-12-10 09:47:31'),
(85, NULL, 'LOGIN_FAILED', '{\"identifier\":\"admin@kahanniland.com\",\"reason\":\"User not found\"}', '127.0.0.1', '2026-12-10 09:47:35'),
(86, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '127.0.0.1', '2026-12-10 09:47:41'),
(87, NULL, 'LOGIN_FAILED', '{\"identifier\":\"admin@kahainiland.com\",\"reason\":\"User not found\"}', '127.0.0.1', '2026-12-10 10:42:40'),
(88, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '127.0.0.1', '2026-12-10 10:42:53'),
(89, 1, 'LOGIN', '{\"email\":\"admin@kahaniland.com\",\"role\":\"admin\",\"platform\":\"web\"}', '127.0.0.1', '2026-12-11 07:42:50');

-- --------------------------------------------------------

--
-- Table structure for table `user_rewards`
--

CREATE TABLE `user_rewards` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `coins` int(11) NOT NULL DEFAULT 100,
  `gems` int(11) NOT NULL DEFAULT 10,
  `daily_streak` int(11) NOT NULL DEFAULT 1,
  `last_spin_date` date DEFAULT NULL,
  `last_active_date` date DEFAULT NULL,
  `badges` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`badges`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user_roles`
--

CREATE TABLE `user_roles` (
  `id` int(11) NOT NULL,
  `role_name` varchar(50) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `permissions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`permissions`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_roles`
--

INSERT INTO `user_roles` (`id`, `role_name`, `description`, `permissions`, `created_at`, `updated_at`) VALUES
(1, 'superadmin', 'System Super Administrator', NULL, '2026-09-24 08:42:32', '2026-09-24 08:42:32'),
(2, 'admin', 'Portal Administrator', NULL, '2026-09-24 08:42:32', '2026-09-24 08:42:32'),
(3, 'user', 'Standard App & Web User', NULL, '2026-09-24 08:42:32', '2026-09-24 08:42:32'),
(4, 'subscriber', 'Paid Subscriber User', NULL, '2026-09-24 08:42:32', '2026-09-24 08:42:32');

-- --------------------------------------------------------

--
-- Table structure for table `user_sessions`
--

CREATE TABLE `user_sessions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `token` varchar(500) NOT NULL,
  `device_type` varchar(50) DEFAULT 'web',
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `expires_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_sessions`
--

INSERT INTO `user_sessions` (`id`, `user_id`, `token`, `device_type`, `ip_address`, `user_agent`, `is_active`, `expires_at`, `created_at`, `updated_at`) VALUES
(1, 58, 'sample-jwt-token-xyz', 'web', NULL, NULL, 1, NULL, '2026-09-24 08:49:32', '2026-09-24 08:49:32'),
(2, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MDI0MDEzNCwiZXhwIjoxNzkyODMyMTM0fQ.L4TtNL6t1w-GOKmUDI-u3lsh2HvTFNFyIEFcHfYQN5Q', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36 Edg/153.0.0.0', 1, NULL, '2026-09-24 08:55:35', '2026-09-24 08:55:35'),
(3, 57, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NTcsIm5hbWUiOiJBa3JpdGkiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTAyNDQxMDcsImV4cCI6MTc5MjgzNjEwN30.mpMApvmpNuZiDRKmp92MY3G9WNjdrntjKCTFtSHsK6I', 'app', '::ffff:192.168.1.5', 'okhttp/4.9.2', 1, NULL, '2026-09-24 10:01:47', '2026-09-24 10:01:47'),
(4, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MDMxNjY0NiwiZXhwIjoxNzkyOTA4NjQ2fQ.CbZUgelmWUL0ik7X_lN8fvgnYjbBB5paGCvqDLPkfCQ', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36 Edg/153.0.0.0', 1, NULL, '2026-09-25 06:10:46', '2026-09-25 06:10:46'),
(5, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MDU3NzM1NCwiZXhwIjoxNzkzMTY5MzU0fQ.C3abL77jHQzrIIfhmIqiXlvS5zSmGWeSN9yDJKl6bes', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 1, NULL, '2026-09-28 06:35:54', '2026-09-28 06:35:54'),
(6, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MDU4MjYxMiwiZXhwIjoxNzkzMTc0NjEyfQ.L_ryCPCBUO2RcpR0YmRw69MzrPobgH0jeFndXz626nQ', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 1, NULL, '2026-09-28 08:03:32', '2026-09-28 08:03:32'),
(7, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MDU4NDMxMywiZXhwIjoxNzkzMTc2MzEzfQ.P-p8vuPdSCcdODN9yqA-XMkkhvFPSuAV1PBqrd0sj5M', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 1, NULL, '2026-09-28 08:31:53', '2026-09-28 08:31:53'),
(8, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MDU5NDE2MywiZXhwIjoxNzkzMTg2MTYzfQ.-P6JB3VJymvw0OoV8FNc9Jr6IaKt1n0jydbmrXjprOg', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 1, NULL, '2026-09-28 11:16:03', '2026-09-28 11:16:03'),
(9, 107, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTA3LCJlbWFpbCI6InRlc3RfcnVubmVyXzE3OTA1OTY3OTUzNjhAa2FoYW5pbGFuZC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MDU5Njc5NSwiZXhwIjoxNzkwNjExMTk1fQ.bU7_j8fhLqXo08kLIop3tKYmXpNVFKKduvwU9xuJ1_A', 'web', '::ffff:127.0.0.1', NULL, 1, NULL, '2026-09-28 11:59:55', '2026-09-28 11:59:55'),
(10, 107, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTA3LCJlbWFpbCI6InRlc3RfcnVubmVyXzE3OTA1OTY3OTUzNjhAa2FoYW5pbGFuZC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MDU5Njc5NSwiZXhwIjoxNzkwNjExMTk1fQ.bU7_j8fhLqXo08kLIop3tKYmXpNVFKKduvwU9xuJ1_A', 'web', '::ffff:127.0.0.1', NULL, 1, NULL, '2026-09-28 11:59:55', '2026-09-28 11:59:55'),
(11, 108, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTA4LCJlbWFpbCI6InRlc3RfcnVubmVyXzE3OTA1OTc2MzIyMTRAa2FoYW5pbGFuZC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MDU5NzYzMiwiZXhwIjoxNzkwNjEyMDMyfQ.nSe5Q30xZptX_gvZXeqmuS9CllCJUxgfq5cRbI5wBtI', 'web', '::ffff:127.0.0.1', NULL, 1, NULL, '2026-09-28 12:13:52', '2026-09-28 12:13:52'),
(12, 108, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTA4LCJlbWFpbCI6InRlc3RfcnVubmVyXzE3OTA1OTc2MzIyMTRAa2FoYW5pbGFuZC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MDU5NzYzMiwiZXhwIjoxNzkwNjEyMDMyfQ.nSe5Q30xZptX_gvZXeqmuS9CllCJUxgfq5cRbI5wBtI', 'web', '::ffff:127.0.0.1', NULL, 1, NULL, '2026-09-28 12:13:52', '2026-09-28 12:13:52'),
(13, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MDY1ODg3MiwiZXhwIjoxNzkwNjczMjcyfQ.AWlDp-NwNEhATXANHDz02LA_-rWN98g5u6oEXuUHPd8', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 1, NULL, '2026-09-29 05:14:32', '2026-09-29 05:14:32'),
(14, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MDY2MzgyNywiZXhwIjoxNzkwNjc4MjI3fQ.TnhBW4apKmZnUi8fRZpMr3im2MQb_TIuf1pMEfjTXcI', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 1, NULL, '2026-09-29 06:37:07', '2026-09-29 06:37:07'),
(15, 33, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MzMsImVtYWlsIjoia3VtYXJpY2hhbmRhbmlAZ21haWwuY29tIiwicm9sZSI6InVzZXIiLCJpYXQiOjE3OTA2Njc5NjksImV4cCI6MTc5MDY4MjM2OX0.TYljlKdOwhrdHqnwgnqsD5KyUGKxUKLX0O6vAzKd510', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 1, NULL, '2026-09-29 07:46:09', '2026-09-29 07:46:09'),
(16, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MDY2ODA4OCwiZXhwIjoxNzkwNjgyNDg4fQ.yU7xT32d2dzcLZYwqM_bEYlqEwP_uEO03SalnZVzh34', 'web', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36 Edg/154.0.0.0', 1, NULL, '2026-09-29 07:48:08', '2026-09-29 07:48:08'),
(17, 57, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NTcsIm5hbWUiOiJBa3JpdGkiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTA2NzQxMDIsImV4cCI6MTc5MDY4ODUwMn0.dyJeeaGDlIKPMcqrKfXVR9hQEq7Pa1MTLsVMMeJj4tY', 'app', '::ffff:192.168.1.19', 'okhttp/4.9.2', 1, NULL, '2026-09-29 09:28:22', '2026-09-29 09:28:22'),
(20, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MzM0MjMzOCwiZXhwIjoxNzk1OTM0MzM4fQ.csHkIEAu7VVXBqJdesJKAFGrnRK-_Xbger0mzytf8o0', 'web', '127.0.0.1', NULL, 1, NULL, '2026-10-30 06:38:58', '2026-10-30 06:38:58'),
(25, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MzM0MjM3MCwiZXhwIjoxNzk1OTM0MzcwfQ.77yATdb50JV9_jm8-tAk_bGk5GJ737RRU8lYpiFXVI8', 'web', '127.0.0.1', NULL, 1, NULL, '2026-10-30 06:39:30', '2026-10-30 06:39:30'),
(28, 113, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTEzLCJuYW1lIjoiQ2hhbmRhbmkiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTMzNDQ2NDAsImV4cCI6MTc5NTkzNjY0MH0.TjMX2GPoopU3WCpXc0G2nMDSgNW1KXRdX_-61-q_4sI', 'app', '192.168.1.19', 'okhttp/4.9.2', 1, NULL, '2026-10-30 07:17:20', '2026-10-30 07:17:20'),
(29, 113, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTEzLCJuYW1lIjoiQ2hhbmRhbmkiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTMzNDQ2ODksImV4cCI6MTc5NTkzNjY4OX0.1efWFzI3-vpS2wrTUJV0L2-OWeDYiS7rfS3hitbvJlk', 'app', '192.168.1.19', 'okhttp/4.9.2', 1, NULL, '2026-10-30 07:18:09', '2026-10-30 07:18:09'),
(30, 113, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTEzLCJuYW1lIjoiQ2hhbmRhbmkiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTMzNDUzNzcsImV4cCI6MTc5NTkzNzM3N30.OxVPoAOKH-b6VU4wxx91wY40S0hU8b8Z13wmgBhhGY4', 'app', '192.168.1.19', 'okhttp/4.9.2', 1, NULL, '2026-10-30 07:29:37', '2026-10-30 07:29:37'),
(31, 113, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTEzLCJuYW1lIjoiQ2hhbmRhbmkiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTMzNDY0MzAsImV4cCI6MTc5NTkzODQzMH0.yXh2klweXYcAiQ6bxrx-KTHQCOoaSKrIV4Bxnny2Yrw', 'app', '192.168.1.19', 'okhttp/4.9.2', 1, NULL, '2026-10-30 07:47:10', '2026-10-30 07:47:10'),
(32, 113, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTEzLCJuYW1lIjoiQ2hhbmRhbmkiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTMzNDcyNTUsImV4cCI6MTc5NTkzOTI1NX0.nTjK9J_v1xhsm5MvvCBy9XP7cu-KKGGAIu3HZwehHKk', 'app', '192.168.1.19', 'okhttp/4.9.2', 1, NULL, '2026-10-30 08:00:55', '2026-10-30 08:00:55'),
(33, 57, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NTcsIm5hbWUiOiJBa3JpdGkiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTMzNDc1NzksImV4cCI6MTc5NTkzOTU3OX0.l0NgpHduqzRe1l61BcSkM7HjIHlwuTipC70bf7dVrfY', 'app', '192.168.1.3', 'okhttp/4.9.2', 1, NULL, '2026-10-30 08:06:19', '2026-10-30 08:06:19'),
(34, 114, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTE0LCJuYW1lIjoiQWtyaXRpIEt1bWFyaSIsInR5cGUiOiJhcHBfdXNlciIsImlhdCI6MTc5MzM1MjY3NiwiZXhwIjoxNzk1OTQ0Njc2fQ.1oXu06ZkjlG6fC0H86l8r5vBX8l9x-T92uG4Ree0fDo', 'app', '192.168.1.11', 'okhttp/4.9.2', 1, NULL, '2026-10-30 09:31:16', '2026-10-30 09:31:16'),
(35, 113, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTEzLCJuYW1lIjoiQ2hhbmRhbmkiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTMzNTM5NDEsImV4cCI6MTc5NTk0NTk0MX0.iXFz7ASVj27dMjqPMkvAW2om3-hpKgV0qx7B0x22AdE', 'app', '192.168.1.19', 'okhttp/4.9.2', 1, NULL, '2026-10-30 09:52:22', '2026-10-30 09:52:22'),
(36, 113, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTEzLCJuYW1lIjoiQ2hhbmRhbmkiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTMzNTM5NDcsImV4cCI6MTc5NTk0NTk0N30.n_nVP7rpYlkAleo72eHvdwv-urq8gwMbd2pVkxvtfW4', 'app', '192.168.1.3', 'okhttp/4.9.2', 1, NULL, '2026-10-30 09:52:27', '2026-10-30 09:52:27'),
(41, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MzM1NzQ2MSwiZXhwIjoxNzk1OTQ5NDYxfQ.V_u3SFJfIL-bGc8NCSEaEbXD_wlFKaxfUoc2mpqrCF0', 'web', '127.0.0.1', 'node', 1, NULL, '2026-10-30 10:51:01', '2026-10-30 10:51:01'),
(42, 23, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MjMsImVtYWlsIjoiYWFyYXYuc2hhcm1hQGV4YW1wbGUuY29tIiwicm9sZSI6InVzZXIiLCJpYXQiOjE3OTMzNTc1NDUsImV4cCI6MTc5NTk0OTU0NX0.gY5rVegI4V4RF4n2VNbia72ygbxFr36zYhfPxiIYFPg', 'web', '127.0.0.1', 'node', 1, NULL, '2026-10-30 10:52:25', '2026-10-30 10:52:25'),
(43, 117, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTE3LCJuYW1lIjoiTWludHUiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTMzNTc3NTIsImV4cCI6MTc5NTk0OTc1Mn0.7vfXTUyTFB0-YzibQrv_86HTOIz0PDDffcPAKBKpqJI', 'app', '192.168.1.3', 'okhttp/4.9.2', 1, NULL, '2026-10-30 10:55:52', '2026-10-30 10:55:52'),
(44, 117, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTE3LCJuYW1lIjoiTWludHUiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTMzNTc3NzYsImV4cCI6MTc5NTk0OTc3Nn0.y7zsuSaG0oT5pE7nzT3irV7cqLjK0iyPJ5hFKPOj4U0', 'app', '192.168.1.3', 'okhttp/4.9.2', 1, NULL, '2026-10-30 10:56:16', '2026-10-30 10:56:16'),
(45, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MzM1ODEyNSwiZXhwIjoxNzk1OTUwMTI1fQ.ISjctD_BsrmMtGyk0zi6PDyAZ4v0el-nwbAJXCE8T8Y', 'web', '127.0.0.1', 'node', 1, NULL, '2026-10-30 11:02:05', '2026-10-30 11:02:05'),
(46, 23, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MjMsImVtYWlsIjoiYWFyYXYuc2hhcm1hQGV4YW1wbGUuY29tIiwicm9sZSI6InVzZXIiLCJpYXQiOjE3OTMzNTgxMjYsImV4cCI6MTc5NTk1MDEyNn0.RNhqiKcAYhdTdAFCISBeJh8woxRphf9F2ZZarAPbd-U', 'web', '127.0.0.1', 'node', 1, NULL, '2026-10-30 11:02:06', '2026-10-30 11:02:06'),
(49, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MzM1ODQ1MSwiZXhwIjoxNzk1OTUwNDUxfQ.Fb5dAYaeIKrEzq-_vUgpBOtw_wyhczaA3nqfO8x0VbY', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36 Edg/156.0.0.0', 1, NULL, '2026-10-30 11:07:32', '2026-10-30 11:07:32'),
(50, 113, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTEzLCJuYW1lIjoiQ2hhbmRhbmkiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTMzNTkxNDksImV4cCI6MTc5NTk1MTE0OX0.WVypMX8AVsbpdgli8FSYHc-Ni2e3JIqBUqum0CTac10', 'app', '192.168.1.19', 'okhttp/4.9.2', 1, NULL, '2026-10-30 11:19:09', '2026-10-30 11:19:09'),
(51, 117, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTE3LCJuYW1lIjoiTWludHUiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTMzNTk3MTksImV4cCI6MTc5NTk1MTcxOX0.MsWbr680CGZ1Q4lj4kCrnJfUKFNn2qwByl4biLjD5SM', 'app', '192.168.1.3', 'okhttp/4.9.2', 1, NULL, '2026-10-30 11:28:39', '2026-10-30 11:28:39'),
(52, 117, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTE3LCJuYW1lIjoiTWludHUiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTM0MzEyMzUsImV4cCI6MTc5NjAyMzIzNX0.s-464qicj6x0IRUN2Mm3A-p9HWWuLQxvRjGBWgLoSvg', 'app', '192.168.1.3', 'okhttp/4.9.2', 1, NULL, '2026-10-31 07:20:35', '2026-10-31 07:20:35'),
(53, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5MzQzMTI0NiwiZXhwIjoxNzk2MDIzMjQ2fQ.4kitM1sa7p7tC7C8u5tlnKMdy-Q2As2QghzhN4cqYDw', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36 Edg/156.0.0.0', 1, NULL, '2026-10-31 07:20:46', '2026-10-31 07:20:46'),
(54, 114, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTE0LCJuYW1lIjoiQWtyaXRpIEt1bWFyaSIsInR5cGUiOiJhcHBfdXNlciIsImlhdCI6MTc5MzQzMTk4MywiZXhwIjoxNzk2MDIzOTgzfQ.q_Y3_e3ZYLZFOvzFhhvstL4p2r9Udz7u438SUGGv_zo', 'app', '192.168.1.11', 'okhttp/4.9.2', 1, NULL, '2026-10-31 07:33:03', '2026-10-31 07:33:03'),
(55, 114, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTE0LCJuYW1lIjoiQWtyaXRpIEt1bWFyaSIsInR5cGUiOiJhcHBfdXNlciIsImlhdCI6MTc5MzQzMTk5NCwiZXhwIjoxNzk2MDIzOTk0fQ.8U9GP-nUUUqE3L-mYcGaRkC3P0hlg40vFgHgtUoDZ5E', 'app', NULL, 'okhttp/4.9.2', 1, NULL, '2026-10-31 07:33:14', '2026-10-31 07:33:14'),
(56, 114, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTE0LCJuYW1lIjoiQWtyaXRpIEt1bWFyaSIsInR5cGUiOiJhcHBfdXNlciIsImlhdCI6MTc5MzQzMjAwOCwiZXhwIjoxNzk2MDI0MDA4fQ.ccc5YTAdtjWIJ21ZXkgq-PXndmOEntLdwbF0DBfGPOk', 'app', '192.168.1.11', 'okhttp/4.9.2', 1, NULL, '2026-10-31 07:33:29', '2026-10-31 07:33:29'),
(57, 114, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTE0LCJuYW1lIjoiQWtyaXRpIEt1bWFyaSIsInR5cGUiOiJhcHBfdXNlciIsImlhdCI6MTc5MzQzMjA0MiwiZXhwIjoxNzk2MDI0MDQyfQ.d6-5v2UUCtQ9ddJdv7yForJ935oj9HuRR6jPBN45wPo', 'app', '192.168.1.11', 'okhttp/4.9.2', 1, NULL, '2026-10-31 07:34:02', '2026-10-31 07:34:02'),
(58, 117, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTE3LCJuYW1lIjoiTWludHUiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTM0MzI0MjcsImV4cCI6MTc5NjAyNDQyN30.uB8FJ6pqgptp9KAIaoCXui-i9Xr_-uDy3z2Fxq-P2qQ', 'app', '192.168.1.3', 'okhttp/4.9.2', 1, NULL, '2026-10-31 07:40:27', '2026-10-31 07:40:27'),
(59, 117, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTE3LCJuYW1lIjoiTWludHUiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTM0MzI0NTIsImV4cCI6MTc5NjAyNDQ1Mn0.S8IS1rgEsNT-KpXEO04h6BcLRWmSy4ZR0vB9pDtvyj4', 'app', '192.168.1.3', 'okhttp/4.9.2', 1, NULL, '2026-10-31 07:40:52', '2026-10-31 07:40:52'),
(60, 114, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTE0LCJuYW1lIjoiQWtyaXRpIEt1bWFyaSIsInR5cGUiOiJhcHBfdXNlciIsImlhdCI6MTc5MzQzNDA0NywiZXhwIjoxNzk2MDI2MDQ3fQ.fCIsoacf1Pg9hcn7Rfbtaw1RtEmZ5wQN2SI5UeSJDss', 'app', NULL, 'okhttp/4.9.2', 1, NULL, '2026-10-31 08:07:27', '2026-10-31 08:07:27'),
(61, 114, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTE0LCJuYW1lIjoiQWtyaXRpIEt1bWFyaSIsInR5cGUiOiJhcHBfdXNlciIsImlhdCI6MTc5MzQzNDA1MywiZXhwIjoxNzk2MDI2MDUzfQ.8_Ymvo0yzx1VgHdAExlXhn--dmlFW1uNj1xGkvp2ZfA', 'app', '192.168.1.11', 'okhttp/4.9.2', 1, NULL, '2026-10-31 08:07:33', '2026-10-31 08:07:33'),
(62, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5Njg4ODc5OCwiZXhwIjoxNzk5NDgwNzk4fQ.TVlVVteigjM7pBGtguYnpm9SJIgv9nd4zB1SJpgBlbY', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 1, NULL, '2026-12-10 07:46:39', '2026-12-10 07:46:39'),
(63, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5Njg5MDI4OSwiZXhwIjoxNzk5NDgyMjg5fQ.53cCzaJqghpFS5S1oof9h3YoOp3cQ3M_jdgoVDV4L6A', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 1, NULL, '2026-12-10 08:11:29', '2026-12-10 08:11:29'),
(64, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5Njg5NjAwMiwiZXhwIjoxNzk5NDg4MDAyfQ.MOTBcAdYNItHbg2cuVcOYsoEqkLD2mcFIDQyU8egI00', 'web', NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 1, NULL, '2026-12-10 09:46:42', '2026-12-10 09:46:42'),
(65, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5Njg5NjA2MSwiZXhwIjoxNzk5NDg4MDYxfQ.JD5f4Pu7zYwYAJlNTXOpmiXqVaNEMPSRtrG-sbXdRxw', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 1, NULL, '2026-12-10 09:47:41', '2026-12-10 09:47:41'),
(66, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5Njg5OTM3MiwiZXhwIjoxNzk5NDkxMzcyfQ.cZO65jWV0uRSKw_jbA8QuUMPJQakVq8stIqMaEFGvIs', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 1, NULL, '2026-12-10 10:42:53', '2026-12-10 10:42:53'),
(67, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBrYWhhbmlsYW5kLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5Njk3NDk3MCwiZXhwIjoxNzk5NTY2OTcwfQ.ubPeCv0kyay7jOvviy_3L-CNyRgI0BdAMOxbzLieae8', 'web', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0', 1, NULL, '2026-12-11 07:42:50', '2026-12-11 07:42:50'),
(68, 113, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTEzLCJuYW1lIjoiQ2hhbmRhbmkiLCJ0eXBlIjoiYXBwX3VzZXIiLCJpYXQiOjE3OTY5NzgxMDYsImV4cCI6MTc5OTU3MDEwNn0.rw3FaweqVxQAwYGZQqv5O2kZnXY71nRQ7ATY19ODm2A', 'app', '192.168.1.19', 'okhttp/4.9.2', 1, NULL, '2026-12-11 08:35:06', '2026-12-11 08:35:06');

-- --------------------------------------------------------

--
-- Table structure for table `videos`
--

CREATE TABLE `videos` (
  `id` int(11) NOT NULL,
  `category` varchar(100) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `youtube_url` varchar(500) NOT NULL,
  `thumbnail` varchar(500) DEFAULT NULL,
  `duration` varchar(20) DEFAULT NULL,
  `views` int(11) DEFAULT 0,
  `likes` int(11) DEFAULT 0,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `class_id` int(11) DEFAULT NULL,
  `youtube_video_id` varchar(32) DEFAULT NULL,
  `video_source` enum('MANUAL','YOUTUBE') NOT NULL DEFAULT 'MANUAL',
  `video_type` enum('SHORT','LONG') NOT NULL DEFAULT 'LONG',
  `video_type_override` enum('AUTO','SHORT','LONG') NOT NULL DEFAULT 'AUTO',
  `published_at` datetime DEFAULT NULL,
  `sync_status` enum('SYNCED','PENDING','FAILED','UNAVAILABLE','MANUAL') NOT NULL DEFAULT 'MANUAL',
  `is_visible` tinyint(1) NOT NULL DEFAULT 1,
  `is_embeddable` tinyint(1) NOT NULL DEFAULT 1,
  `youtube_privacy_status` varchar(32) NOT NULL DEFAULT 'public',
  `last_synced_at` datetime DEFAULT NULL,
  `category_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `videos`
--

INSERT INTO `videos` (`id`, `category`, `title`, `description`, `youtube_url`, `thumbnail`, `duration`, `views`, `likes`, `status`, `created_at`, `updated_at`, `class_id`, `youtube_video_id`, `video_source`, `video_type`, `video_type_override`, `published_at`, `sync_status`, `is_visible`, `is_embeddable`, `youtube_privacy_status`, `last_synced_at`, `category_id`) VALUES
(1, 'Storytelling', 'Welcome to KahaniLand 🌈 Moral Panchatantra Stories for Kids', 'A magical world where stories come alive and values are gently taught through fun and engaging Panchatantra tales....\n\nAt Kahani Land, we create moral stories for kids that help children learn important life lessons like:\n✨ Honesty\n✨ Kindness\n✨ Friendship\n✨ Respect\n✨ Wisdom\n\nOur stories are simple, entertaining, and meaningful—perfect for young minds to enjoy while learning the values that shape a better future.\n', 'https://www.youtube.com/watch?v=q-uc5JN2fz4', 'https://img.youtube.com/vi/q-uc5JN2fz4/mqdefault.jpg', '', 0, 0, 'active', '2026-07-24 18:29:48', '2026-12-10 09:51:58', 1, 'q-uc5JN2fz4', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(2, 'Educational', ' KahaniLand 🎈Suno Kahani Aur Seekho Zindagi | Moral Stories for Kids in Hindi | Fun Learning Stories', 'Welcome to KahaniLand 🎈\n“Suno Kahani Aur Seekho Zindagi”\n\nYeh ek magical duniya hai jahan har kahani sirf entertaining nahi, balki life lessons aur good values bhi sikhati hai ❤️\n\n👧🧒 KahaniLand par aapke bachche seekhenge:\n✨ Achhi aadatein\n✨ Sharing aur kindness\n✨ Respect aur honesty\n✨ Family values\n✨ Confidence aur positivity', 'https://www.youtube.com/watch?v=ep7wNxSP-rM', 'https://img.youtube.com/vi/ep7wNxSP-rM/mqdefault.jpg', '', 0, 0, 'active', '2026-07-24 18:29:48', '2026-12-10 09:51:58', 2, 'ep7wNxSP-rM', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(3, 'Documentary', ' Dhoort Billi Ka Nyay Ya Dhoka?', 'Welcome to KahaniLands 🌟\n\nYeh hamari pehli kahani Dhoort Billi aur Nyay hai — ek rochak Hindi moral story jo sikhati hai ki meethi baaton par andha vishwas kabhi nahi karna chahiye. Ek chalak billi apni chaal se sabko hairaan kar deti hai… aage kya hota hai? Puri kahani zaroor dekhiye! 👀', 'https://www.youtube.com/watch?v=iaNvl_bmtw0', 'https://img.youtube.com/vi/iaNvl_bmtw0/mqdefault.jpg', '', 0, 0, 'active', '2026-07-24 18:29:48', '2026-12-10 09:51:58', 3, 'iaNvl_bmtw0', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(4, 'Entertainment', ' Ek Pal Ka Krodh, Zindagi Bhar Ka Pachtawa! Gopal Ki Aapbeeti', 'Welcome back to KahaniLands 🌟\n\nEpisode 2 – Gopal ki Aapbeeti: Krodh Mein Liya Gaya Ek Galat Kadam ek dil ko chhoo lene wali kahani hai jo batati hai ki gusse mein liya gaya faisla zindagi badal sakta hai.\n\nGopal ke saath aisa kya hua ki usne krodh mein aakar ek aisa kadam utha liya jiska use baad mein pachtawa hua? 😔\nIs emotional aur seekh dene wali kahani ka sach jaanne ke liye video ko end tak zaroor dekhein! 👀🔥\n\nAgar kahani pasand aaye toh Like 👍, Share 📲 aur Comment 💬 zaroor karein.\nAur aisi hi powerful moral stories ke liye KahaniLands ko Subscribe 🔔 karna na bhoolein — yeh safar abhi shuru hua hai! ❤️🚀', 'https://www.youtube.com/watch?v=GO_LzuGLZiw', 'https://img.youtube.com/vi/GO_LzuGLZiw/mqdefault.jpg', '', 0, 0, 'active', '2026-07-24 18:29:48', '2026-12-10 09:51:58', 4, 'GO_LzuGLZiw', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(5, 'Entertainment', ' Daddu aur Mohit ki Kahani I Samay Par Liya Gaya Nirnay Sada Theek Hota Hai ', 'Welcome to KahaniLand 🌟\n\nDaddu aur Mohit ki Kahani ek dilchasp aur seekh dene wali Hindi moral story hai jo batati hai ki samay par liya gaya sahi nirnay hamesha zindagi ko behtar bana deta hai.\n\nMohit ke saamne aisi kaunsi paristhiti aayi jahan use turant faisla lena pada? Aur kaise us nirnay ne uski zindagi badal di? 🤔\nIs prernaadayak kahani ka poora sach jaanne ke liye video ko end tak zaroor dekhein! 👀✨\n\nAgar aapko moral stories, life lessons aur emotional kahaniyan pasand hain, toh video ko Like 👍, Share 📲 aur Comment 💬 karein.\nAur aisi hi prernaadayak kahaniyon ke liye KahaniLands ko Subscribe 🔔 karna na bhoolein — aapka support hi hamari taqat hai ❤️🚀', 'https://www.youtube.com/watch?v=NnNzkEHQjLQ', 'https://img.youtube.com/vi/NnNzkEHQjLQ/mqdefault.jpg', '', 0, 0, 'active', '2026-07-24 18:29:48', '2026-12-10 09:51:58', 5, 'NnNzkEHQjLQ', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(6, 'Entertainment', ' Abdul aur Bakri Ke Bacchey Ki Kahani', 'Welcome to KahaniLands 🌟\n\nAaj ki kahani Abdul aur Bakri ke Bacchey ki Kahani ek dil ko chhoo lene wali Hindi moral story hai jo insaaniyat, daya aur sahi faisle ki taqat ko dikhati hai.\n\nJab Abdul ki mulaqat ek chhote se bakri ke bacche se hoti hai, tab ek aisi paristhiti saamne aati hai jo uski soch aur dil dono ko parakh leti hai. Kya Abdul sahi nirnay le paayega? Aur kya is chhoti si ghatna se koi badi seekh milegi? 🐐✨\n\nIs emotional aur prernaadayak kahani ka poora sach jaanne ke liye video ko end tak zaroor dekhein! 👀❤️\n\nAgar aapko moral stories, emotional kahaniyan aur life lessons pasand hain, toh video ko Like 👍, Share 📲 aur Comment 💬 zaroor karein.\nAur aisi hi dilchasp kahaniyon ke liye KahaniLands ko Subscribe 🔔 karna na bhoolein — yeh safar abhi shuru hua hai! 🚀\n', 'https://www.youtube.com/watch?v=tEKr3f74o1I', 'https://img.youtube.com/vi/tEKr3f74o1I/mqdefault.jpg', '', 0, 0, 'active', '2026-07-24 18:29:48', '2026-12-10 09:51:58', 6, 'tEKr3f74o1I', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(7, 'Storytelling', ' Jahan Ekta Hoti Hai, Wahan Jeet Pakki Hoti Hai | Best Moral Story For Kids | KahaniLand', 'Kya sirf ekta aur teamwork se har mushkil ko haraya ja sakta hai? 🌟\nDekhiye hamari latest inspiring kids story “Jahan Ekta Hoti Hai, Wahan Jeet Pakki Hoti Hai” aur seekhiye dosti, teamwork aur saath rehne ki asli taakat! 🐦✨\n\nYeh fun-filled aur emotional moral story bachchon ko ek important life lesson deti hai  jab hum saath hote hain, toh jeet pakki hoti hai ❤️\n\nAgar aapko aisi entertaining aur seekh dene wali animated stories pasand hain, toh KahaniLand ko abhi Subscribe karein aur har hafte naye stories ka maza lein 🔔\n\n👉 Like, Share aur Subscribe karna mat bhooliye!', 'https://www.youtube.com/watch?v=MnsrEooIJNA', 'https://img.youtube.com/vi/MnsrEooIJNA/mqdefault.jpg', '', 0, 0, 'active', '2026-07-24 18:29:48', '2026-12-10 09:51:58', 7, 'MnsrEooIJNA', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(8, 'Storytelling', ' Aman Aur Chidiyaghar Ka Anokha Sabak | Hindi Moral Story For Kids', '🦁✨ Kya ek chhoti si zoo trip Aman ki soch badal sakti hai?\nDekhiye “Aman Aur Chidiyaghar Ka Anokha Sabak” — ek pyari aur seekh dene wali kahani jo bachchon ko kindness, understanding aur animals se pyaar karna sikhati hai ❤️🐘\n\nAgar aapko aisi entertaining aur moral wali Hindi stories pasand hain, toh hamare channel ko Subscribe zaroor karein aur Bell Icon dabana na bhoolein 🔔', 'https://www.youtube.com/watch?v=o0UpdwOv03g', 'https://img.youtube.com/vi/o0UpdwOv03g/mqdefault.jpg', '', 0, 0, 'active', '2026-07-24 18:29:48', '2026-12-10 09:51:58', 8, 'o0UpdwOv03g', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(9, 'Entertainment', '  IN  Skip navigation Search    Create  9+  Avatar image सुंदर वन की कहानी | बच्चों की नैतिक कहानी | Hindi Moral Story for Kids | KahaniLand', '  #KidsLearning #KidsEntertainment #KidsStory\n🌈 KahaniLand में आपका हार्दिक स्वागत है!\n\nजहाँ हर कहानी बच्चों के चेहरे पर मुस्कान लाती है और उनके जीवन में अच्छे संस्कारों का बीज बोती है। ❤️\n\nआज की कहानी .....\"सुंदर वन की कहानी\",हमें सिखाती है कि प्रेम, एकता, दया, ईमानदारी और प्रकृति की रक्षा......ही एक सुंदर समाज और खुशहाल जीवन की नींव हैं। जंगल के प्यारे-प्यारे जानवरों के साथ यह रोमांचक सफर बच्चों को मनोरंजन के साथ-साथ जीवन की अनमोल सीख भी देगा।\n\n👵 और हाँ... आपकी अपनी प्यारी Leela Dede फिर से लेकर आई हैं एक नई मज़ेदार कहानी! उनकी मीठी आवाज़, प्यारा अंदाज़ और दिल छू लेने वाली सीख बच्चों को हर कहानी से जोड़ देती है। Leela Dede का मानना है कि **हर कहानी एक नया दोस्त, एक नई सीख और एक नई मुस्कान लेकर आती है।\n\nKahaniLand की सोच (Our Ideology)\nहमारा उद्देश्य है कि हर बच्चा कहानियों के माध्यम से *सीखे, मुस्कुराए और बेहतर इंसान बने।* KahaniLand पर आपको मिलेंगी ऐसी कहानियाँ जो बच्चों में नैतिक मूल्य, आत्मविश्वास, कल्पनाशक्ति, दयालुता और सकारात्मक सोच विकसित करें।\n\nहमारा मंत्र:\n\"सुनो कहानी, सीखो ज़िंदगी!\"\n\nअगर आपको Leela Dede की यह कहानी पसंद आए तो:\n👍 वीडियो को Like करें\n💬 Comment करके बताइए कि आपको कहानी से क्या सीख मिली।\n❤️ अपने दोस्तों और परिवार के साथ Share करें।\n🔔 KahaniLand को Subscribe करें और Bell Icon दबाएँ, ताकि Leela Dede की हर नई कहानी सबसे पहले आप तक पहुँचे।\n\n#KahaniLand #LeelaDede #SundarVanKiKahani #HindiStory #MoralStory #KidsStory #HindiKahani #BedtimeStory #Panchatantra #KidsLearning #AnimatedStory #StoryForKids #BachchonKiKahani #EducationalStories #KidsEntertainment #LearnWithStories', 'https://www.youtube.com/watch?v=OWNWAjpabno', 'https://img.youtube.com/vi/OWNWAjpabno/mqdefault.jpg', '', 0, 0, 'active', '2026-09-19 10:33:52', '2026-12-10 09:51:58', 1, 'OWNWAjpabno', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(10, 'Entertainment', ' सियार के झूठ का हुआ पर्दाफाश.....झूठ बोलने का अंजाम | Moral Story in Hindi | KahaniLand', ' #KidsLearning #KidsStory #Panchatantra\nक्या झूठ हमेशा छिपा रह सकता है?\nया एक दिन सच सबके सामने आ ही जाता है?\n\nआज Leela Dede लेकर आई हैं एक रोमांचक और सीख से भरपूर कहानी – \"सियार के झूठ का हुआ पर्दाफाश!\"। इस मज़ेदार जंगल की कहानी में जानिए कैसे एक चालाक सियार अपने झूठ और धोखे से सभी को बेवकूफ बनाने की कोशिश करता है, लेकिन आखिरकार सच की जीत होती है और उसके झूठ का पर्दाफाश हो जाता है।\n\n🌟 इस कहानी से बच्चों को मिलेगी सीख:\n✅ हमेशा सच बोलना चाहिए।\n✅ झूठ और धोखा कभी ज़्यादा देर तक नहीं टिकते।\n✅ ईमानदारी ही सबसे बड़ी ताकत है।\n✅ अच्छे संस्कार जीवन को सफल बनाते हैं।\n\n👵 Leela Dede के साथ हर कहानी बनती है मज़ेदार, ज्ञानवर्धक और यादगार। उनकी प्यारी आवाज़ और सरल अंदाज़ बच्चों को मनोरंजन के साथ जीवन की अनमोल सीख भी देता है।\n\n🌈 KahaniLand की सोच (Our Ideology)\nहमारा विश्वास है कि कहानियाँ केवल मनोरंजन का साधन नहीं, बल्कि बच्चों के व्यक्तित्व निर्माण का आधार हैं। इसलिए KahaniLand पर हर कहानी बच्चों में नैतिक मूल्य, दयालुता, ईमानदारी, आत्मविश्वास, कल्पनाशक्ति और सकारात्मक सोच विकसित करने के उद्देश्य से बनाई जाती है।\n\n💙 KahaniLand का मंत्र:\n\"सुनो कहानी, सीखो ज़िंदगी!\"\n\n👍 अगर आपको यह कहानी पसंद आई हो तो:\n❤️ वीडियो को Like करें\n💬 Comment करके बताइए कि आपको कहानी की सबसे बड़ी सीख क्या लगी।\n📤 अपने दोस्तों और परिवार के साथ Share करें।\n🔔 KahaniLand को Subscribe करें और Bell Icon दबाना न भूलें, ताकि Leela Dede की हर नई कहानी सबसे पहले आप तक पहुँचे।\n\n#KahaniLand #LeelaDede #SiyarKiKahani #SiyarKeJhoothKaHuaPardafash #HindiStory #MoralStory #KidsStory #HindiKahani #BedtimeStory #Panchatantra #AnimatedStory #StoryForKids #BachchonKiKahani #MoralStories #KidsLearning #EducationalStories', 'https://www.youtube.com/watch?v=yHkTSQrurUc', 'https://img.youtube.com/vi/yHkTSQrurUc/mqdefault.jpg', '', 0, 0, 'active', '2026-09-19 10:36:08', '2026-12-10 09:51:58', 2, 'yHkTSQrurUc', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(11, 'Storytelling', '  हाथी और खरगोश की अनोखी दोस्ती | दो मित्रों की कहानी | हिंदी नैतिक कहानी', ' #HindiMoralStory #KidsStory #HindiKahani\n🐘🐰 Hathi Aur Khargosh Ki Anokhi Dosti** ek pyari aur seekh dene wali Hindi moral story hai, jisme do mitra dosti, madad aur samajhdari ka sundar sandesh dete hain. Yeh bachchon ke liye ek mazedaar aur shikshaprad kahani hai.\n\nDekhiye **Do Mitra – Hathi Aur Khargosh Ki Kahani sirf KahaniLand par. ❤️\n\n#HindiKahani #MoralStory #KidsStory #HathiAurKhargosh #BachchonKiKahani #HindiMoralStory #KahaniLand', 'https://www.youtube.com/watch?v=U6y9dQomz9s', 'https://img.youtube.com/vi/U6y9dQomz9s/mqdefault.jpg', '', 0, 0, 'active', '2026-09-19 10:37:21', '2026-12-10 09:51:58', 3, 'U6y9dQomz9s', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(12, 'Animation', ' नन्ही गौरैया ने बदल दिया गुस्सैल कौए को! 🐦❤️ | प्यारी सीख वाली कहानी | KahaniLand', '🐦❤️ नन्ही गौरैया ने बदल दिया गुस्सैल कौए को!\n\nKahaniLand लेकर आया है बच्चों के लिए एक प्यारी, मजेदार और सीख से भरपूर कहानी  - गुस्सैल कौआ और प्यारी गौरैया।\n\nएक गुस्सैल कौआ हर छोटी-सी बात पर नाराज़ हो जाता था। लेकिन फिर उसकी मुलाकात एक नन्ही और समझदार गौरैया से होती है। अपनी प्यारी बातों, समझदारी और अच्छे व्यवहार से गौरैया कैसे उसके दिल को बदल देती है, यही इस कहानी की सबसे खूबसूरत बात है। 🥰\n\n🌸 कहानी से सीख:\nगुस्से से समस्या बढ़ती है, लेकिन प्यार, धैर्य और समझदारी से रिश्ते सुधारे जा सकते हैं। ❤️\n\nअगर आपको हमारी कहानी पसंद आए तो:\n👍 Like करें\n🔔 KahaniLand को Subscribe करें\n💬 Comment में बताएं — आपको कौआ पसंद आया या गौरैया? 🐦\n\nऐसी ही मजेदार और सीख वाली Hindi Kids Stories के लिए जुड़े रहिए KahaniLand के साथ! 🌈✨', 'https://www.youtube.com/watch?v=Ul0UEPHqwE8', 'https://img.youtube.com/vi/Ul0UEPHqwE8/mqdefault.jpg', '', 0, 0, 'active', '2026-09-19 10:38:25', '2026-12-10 09:51:58', 4, 'Ul0UEPHqwE8', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(13, 'Storytelling', ' शरारती बंदर और जीवन भर की सीख 🐒 | Hindi Moral Story | Panchatantra Kahani | Kids Story', '#Panchatantra #HindiKahani #MoralStory\nएक शरारती बंदर अपनी शरारतों के कारण ऐसी मुसीबत में फँस जाता है, जो उसे जीवन भर की एक बड़ी सीख दे जाती है! 🐒🌳\n\nदेखिए यह मजेदार और सीख से भरपूर Hindi Moral Story for Kids, जहाँ शरारत, समझदारी और कर्मों के परिणाम की कहानी बच्चों को एक प्यारा जीवन-संदेश देती है।\n\nऐसी ही मजेदार Hindi Kahani, Panchatantra Stories, Moral Stories और Animated Kids Stories देखने के लिए KahaniLand को Subscribe करें। ❤️\n\nसुनो कहानी, सीखो ज़िंदगी! 📖✨\n\n#SharartiBandar #HindiKahani #MoralStories #Panchatantra #KidsStories #HindiStories #BacchonKiKahani #MoralStory #JungleStory #KahaniLand', 'https://www.youtube.com/watch?v=R2y3O2tzuuk', 'https://img.youtube.com/vi/R2y3O2tzuuk/mqdefault.jpg', '', 0, 0, 'active', '2026-09-19 10:41:23', '2026-12-10 09:51:58', 5, 'R2y3O2tzuuk', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(15, 'Entertainment', ' चिंकू खरगोश और धीरे चलने वाला कछुआ 🐰🐢 | मज़ेदार हिंदी कहानी | Kids Moral Story | KahaniLand', '🐰🐢 चिंकू खरगोश और धीरे चलने वाले कछुए की प्यारी कहानी! ❤️\n\nहेलो बच्चों! 👋🌸\n\nआज लीला दीदी लेकर आई हैं एक बहुत ही मज़ेदार और प्यारी कहानी, जिसमें मिलेंगे आपको चिंकू खरगोश और एक प्यारा-सा कछुआ! 🐰🐢✨\n\nइस कहानी में हँसी, दोस्ती और एक सुंदर सीख है, जो बच्चों को बहुत पसंद आएगी। 😍\n\n🌟 इस कहानी से क्या सीखेंगे?\n❤️ धैर्य रखना\n🤝 दोस्ती की अहमियत समझना\n🌱 कोशिश करते रहना\n\n🎉 कहानी सुनिए, मज़े कीजिए और अपने दोस्तों के साथ भी शेयर कीजिए!\n\nअगर आपको चिंकू और कछुए की कहानी पसंद आए, तो KahaniLand को Subscribe करना न भूलें! 🔔\n\n🌈 KahaniLand — Suno Kahani, Seekho Zindagi!', 'https://www.youtube.com/watch?v=FgrWVfgDh0M', 'https://img.youtube.com/vi/FgrWVfgDh0M/mqdefault.jpg', '', 0, 0, 'active', '2026-09-29 05:34:03', '2026-12-10 09:51:58', NULL, 'FgrWVfgDh0M', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(16, 'Storytelling', ' छोटी परी और पानी की कीमत 💧🧚 | पानी की बचत की सीख | बच्चों की मजेदार कहानी | KahaniLand', 'एक नन्ही परी को मिला पानी की असली कीमत का एहसास! 💧🧚\nक्या वह समझ पाएगी कि पानी हमारे जीवन के लिए कितना अनमोल है?\n\nइस प्यारी और मजेदार कहानी के साथ बच्चों को मिलेगी एक बड़ी सीख — पानी बचाएँ, जीवन बचाएँ! 🌍💙\n\n👧🧒 बच्चों के लिए मजेदार कहानी\n💧 Water Conservation Story\n🌱 Moral Story for Kids\n✨ Hindi Kahani for Kids\n📚 KahaniLand – सुनो कहानी, सीखो ज़िंदगी!', 'https://www.youtube.com/watch?v=wDIrAYsUb5Q', 'https://img.youtube.com/vi/wDIrAYsUb5Q/mqdefault.jpg', '', 0, 0, 'active', '2026-09-29 05:35:38', '2026-12-10 09:51:58', NULL, 'wDIrAYsUb5Q', 'MANUAL', 'LONG', 'AUTO', NULL, 'MANUAL', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(27, 'Storytelling', 'गोलू भालू और गायब चाँद YT STORY 02', 'गोलू भालू और गायब चाँद YT STORY 02', 'https://www.youtube.com/shorts/fiKiYY0eSXg', 'https://img.youtube.com/vi/fiKiYY0eSXg/hqdefault.jpg', '00:59', 0, 0, 'active', '2026-12-10 09:23:59', '2026-12-10 09:23:59', NULL, 'fiKiYY0eSXg', 'YOUTUBE', 'SHORT', 'SHORT', '2026-12-10 14:53:59', 'SYNCED', 1, 1, 'public', '2026-12-10 14:53:59', NULL),
(28, 'Storytelling', 'गोलू भालू और गायब चाँद YT STORY 01 #kahaniland #kidsstories #leeladidi', 'गोलू भालू और गायब चाँद YT STORY 01 #kahaniland #kidsstories #leeladidi', 'https://www.youtube.com/shorts/YR3aDLGGu5I', 'https://img.youtube.com/vi/YR3aDLGGu5I/hqdefault.jpg', '00:59', 0, 0, 'active', '2026-12-10 09:23:59', '2026-12-10 09:23:59', NULL, 'YR3aDLGGu5I', 'YOUTUBE', 'SHORT', 'SHORT', '2026-12-10 14:53:59', 'SYNCED', 1, 1, 'public', '2026-12-10 14:53:59', NULL),
(29, 'Storytelling', 'सोनू ने पैसे बचाए… फिर क्या हुआ? 😲💰#SonuGilhari #HindiMoralStories #KidsStories #BacchonKiKahani', 'सोनू ने पैसे बचाए… फिर क्या हुआ? 😲💰#SonuGilhari #HindiMoralStories #KidsStories #BacchonKiKahani', 'https://www.youtube.com/shorts/yY-YL7U048k', 'https://img.youtube.com/vi/yY-YL7U048k/hqdefault.jpg', '00:59', 0, 0, 'active', '2026-12-10 09:23:59', '2026-12-10 09:23:59', NULL, 'yY-YL7U048k', 'YOUTUBE', 'SHORT', 'SHORT', '2026-12-10 14:53:59', 'SYNCED', 1, 1, 'public', '2026-12-10 14:53:59', NULL),
(30, 'Storytelling', '🐰🐢 चिंकू खरगोश और धीरे चलने वाले कछुए की प्यारी कहानी! ❤️ #kahaniland #bachchonkikahani #kidsstory', '🐰🐢 चिंकू खरगोश और धीरे चलने वाले कछुए की प्यारी कहानी! ❤️ #kahaniland #bachchonkikahani #kidsstory', 'https://www.youtube.com/shorts/pqQ5y1e_BIc', 'https://img.youtube.com/vi/pqQ5y1e_BIc/hqdefault.jpg', '00:59', 0, 0, 'active', '2026-12-10 09:23:59', '2026-12-10 09:23:59', NULL, 'pqQ5y1e_BIc', 'YOUTUBE', 'SHORT', 'SHORT', '2026-12-10 14:53:59', 'SYNCED', 1, 1, 'public', '2026-12-10 14:53:59', NULL),
(31, 'Storytelling', 'गुस्सैल कौआ बन गया अच्छा दोस्त! कैसे? 😲 #kahaniland #kidsstory #bachchonkikahani #moralstory', 'गुस्सैल कौआ बन गया अच्छा दोस्त! कैसे? 😲 #kahaniland #kidsstory #bachchonkikahani #moralstory', 'https://www.youtube.com/shorts/xFrgx-aEtqY', 'https://img.youtube.com/vi/xFrgx-aEtqY/hqdefault.jpg', '00:59', 0, 0, 'active', '2026-12-10 09:23:59', '2026-12-10 09:23:59', NULL, 'xFrgx-aEtqY', 'YOUTUBE', 'SHORT', 'SHORT', '2026-12-10 14:53:59', 'SYNCED', 1, 1, 'public', '2026-12-10 14:53:59', NULL),
(32, 'Storytelling', 'चिंकू खरगोश और प्यारा कछुआ 🐰🐢❤️ | एक मज़ेदार सीख | #Shorts | KahaniLand', 'चिंकू खरगोश और प्यारा कछुआ 🐰🐢❤️ | एक मज़ेदार सीख | #Shorts | KahaniLand', 'https://www.youtube.com/shorts/P2ESzB4BdqU', 'https://img.youtube.com/vi/P2ESzB4BdqU/hqdefault.jpg', '00:59', 0, 0, 'active', '2026-12-10 09:23:59', '2026-12-10 09:23:59', NULL, 'P2ESzB4BdqU', 'YOUTUBE', 'SHORT', 'SHORT', '2026-12-10 14:53:59', 'SYNCED', 1, 1, 'public', '2026-12-10 14:53:59', NULL),
(33, 'Storytelling', 'नन्ही गौरैया ने बदल दिया गुस्सैल कौए को!', 'नन्ही गौरैया ने बदल दिया गुस्सैल कौए को!', 'https://www.youtube.com/shorts/pbC2P0o_Xx4', 'https://img.youtube.com/vi/pbC2P0o_Xx4/hqdefault.jpg', '00:59', 0, 0, 'active', '2026-12-10 09:23:59', '2026-12-10 09:23:59', NULL, 'pbC2P0o_Xx4', 'YOUTUBE', 'SHORT', 'SHORT', '2026-12-10 14:53:59', 'SYNCED', 1, 1, 'public', '2026-12-10 14:53:59', NULL),
(34, 'Storytelling', 'मोंटू बंदर की नीली पूँछ', 'मोंटू बंदर की नीली पूँछ', 'https://www.youtube.com/watch?v=UfZxsJXO0hg', 'https://img.youtube.com/vi/UfZxsJXO0hg/hqdefault.jpg', '', 0, 0, 'active', '2026-12-10 09:51:58', '2026-12-10 09:51:58', NULL, 'UfZxsJXO0hg', 'YOUTUBE', 'LONG', 'LONG', '2026-12-10 15:21:58', 'SYNCED', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(35, 'Storytelling', 'पीहू चिड़िया और हिचकी वाला गाना', 'पीहू चिड़िया और हिचकी वाला गाना', 'https://www.youtube.com/watch?v=j_YpYaVe88g', 'https://img.youtube.com/vi/j_YpYaVe88g/hqdefault.jpg', '', 0, 0, 'active', '2026-12-10 09:51:58', '2026-12-10 09:51:58', NULL, 'j_YpYaVe88g', 'YOUTUBE', 'LONG', 'LONG', '2026-12-10 15:21:58', 'SYNCED', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(36, 'Storytelling', '🌙 गोलू भालू और गायब चाँद | Golu Bhalu Aur Gayab Chaand | Hindi Kids Story | Kahani Land', '🌙 गोलू भालू और गायब चाँद | Golu Bhalu Aur Gayab Chaand | Hindi Kids Story | Kahani Land', 'https://www.youtube.com/watch?v=Yeo3iJK-CHw', 'https://img.youtube.com/vi/Yeo3iJK-CHw/hqdefault.jpg', '', 0, 0, 'active', '2026-12-10 09:51:58', '2026-12-10 09:51:58', NULL, 'Yeo3iJK-CHw', 'YOUTUBE', 'LONG', 'LONG', '2026-12-10 15:21:58', 'SYNCED', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(37, 'Storytelling', '🪔 Tim Tim Diye Jalao ✨ | Diwali Song for Kids | Ram Ji Ki Kahani | Kahani Land', '🪔 Tim Tim Diye Jalao ✨ | Diwali Song for Kids | Ram Ji Ki Kahani | Kahani Land', 'https://www.youtube.com/watch?v=cPG27e9TMxg', 'https://img.youtube.com/vi/cPG27e9TMxg/hqdefault.jpg', '', 0, 0, 'active', '2026-12-10 09:51:58', '2026-12-10 09:51:58', NULL, 'cPG27e9TMxg', 'YOUTUBE', 'LONG', 'LONG', '2026-12-10 15:21:58', 'SYNCED', 1, 1, 'public', '2026-12-10 15:21:58', NULL),
(38, 'Storytelling', 'सोनू गिलहरी की सेविंग बॉक्स 🐿️🪙 | बचत की प्यारी सीख | Kahani Land', 'सोनू गिलहरी की सेविंग बॉक्स 🐿️🪙 | बचत की प्यारी सीख | Kahani Land', 'https://www.youtube.com/watch?v=FYHlm5j8ezo', 'https://img.youtube.com/vi/FYHlm5j8ezo/hqdefault.jpg', '', 0, 0, 'active', '2026-12-10 09:51:58', '2026-12-10 09:51:58', NULL, 'FYHlm5j8ezo', 'YOUTUBE', 'LONG', 'LONG', '2026-12-10 15:21:58', 'SYNCED', 1, 1, 'public', '2026-12-10 15:21:58', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `video_progress`
--

CREATE TABLE `video_progress` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `video_id` int(11) NOT NULL,
  `watched_seconds` int(11) DEFAULT 0,
  `total_seconds` int(11) DEFAULT 0,
  `percentage` decimal(5,2) DEFAULT 0.00,
  `is_completed` tinyint(1) DEFAULT 0,
  `last_watched_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `watch_history`
--

CREATE TABLE `watch_history` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `video_id` int(11) DEFAULT NULL,
  `story_id` int(11) DEFAULT NULL,
  `content_type` enum('video','story') NOT NULL,
  `watched_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `web_users`
--

CREATE TABLE `web_users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` enum('superadmin','admin','moderator','editor') DEFAULT 'admin',
  `status` enum('active','inactive','suspended') DEFAULT 'active',
  `profile_image` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `web_users`
--

INSERT INTO `web_users` (`id`, `name`, `email`, `password`, `phone`, `role`, `status`, `profile_image`, `created_at`, `updated_at`) VALUES
(1, 'Kahani Admin', 'admin@kahaniland.com', '$2b$10$cVtip3YBLgJNajqy/6xjve7PNRs9e7u3c7pVamJcrGB2korOn3lnW', '+91 9876543210', 'admin', 'active', NULL, '2026-09-25 06:48:54', '2026-09-25 06:48:54');

-- --------------------------------------------------------

--
-- Table structure for table `youtube_channel_settings`
--

CREATE TABLE `youtube_channel_settings` (
  `id` int(11) NOT NULL,
  `channel_id` varchar(64) DEFAULT NULL,
  `channel_handle` varchar(128) DEFAULT NULL,
  `channel_title` varchar(255) DEFAULT NULL,
  `uploads_playlist_id` varchar(64) DEFAULT NULL,
  `auto_sync_enabled` tinyint(1) NOT NULL DEFAULT 1,
  `auto_publish_enabled` tinyint(1) NOT NULL DEFAULT 1,
  `sync_interval_minutes` int(11) NOT NULL DEFAULT 30,
  `default_category` varchar(100) DEFAULT 'Storytelling',
  `default_class_id` int(11) DEFAULT NULL,
  `last_sync_at` datetime DEFAULT NULL,
  `last_sync_status` varchar(32) DEFAULT NULL,
  `last_sync_error` text DEFAULT NULL,
  `webhook_subscribed_at` datetime DEFAULT NULL,
  `webhook_lease_seconds` int(11) DEFAULT NULL,
  `is_connected` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `youtube_channel_settings`
--

INSERT INTO `youtube_channel_settings` (`id`, `channel_id`, `channel_handle`, `channel_title`, `uploads_playlist_id`, `auto_sync_enabled`, `auto_publish_enabled`, `sync_interval_minutes`, `default_category`, `default_class_id`, `last_sync_at`, `last_sync_status`, `last_sync_error`, `webhook_subscribed_at`, `webhook_lease_seconds`, `is_connected`, `created_at`, `updated_at`) VALUES
(1, NULL, NULL, NULL, NULL, 1, 1, 30, 'Storytelling', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-10 08:11:33', '2026-12-10 08:11:33');

-- --------------------------------------------------------

--
-- Table structure for table `youtube_sync_logs`
--

CREATE TABLE `youtube_sync_logs` (
  `id` int(11) NOT NULL,
  `trigger_type` enum('MANUAL','SCHEDULED','WEBHOOK','CONNECT') NOT NULL DEFAULT 'MANUAL',
  `status` enum('SUCCESS','PARTIAL','FAILED') NOT NULL DEFAULT 'SUCCESS',
  `videos_fetched` int(11) NOT NULL DEFAULT 0,
  `videos_inserted` int(11) NOT NULL DEFAULT 0,
  `videos_updated` int(11) NOT NULL DEFAULT 0,
  `shorts_count` int(11) NOT NULL DEFAULT 0,
  `longs_count` int(11) NOT NULL DEFAULT 0,
  `error_message` text DEFAULT NULL,
  `started_at` datetime NOT NULL,
  `finished_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure for view `story_categories`
--
DROP TABLE IF EXISTS `story_categories`;

CREATE ALGORITHM=UNDEFINED DEFINER=`kahani_user`@`localhost` SQL SECURITY DEFINER VIEW `story_categories`  AS SELECT `categories`.`id` AS `id`, `categories`.`name` AS `name`, `categories`.`slug` AS `slug`, `categories`.`description` AS `description`, `categories`.`icon` AS `icon`, `categories`.`type` AS `type`, `categories`.`status` AS `status`, `categories`.`created_at` AS `created_at`, `categories`.`updated_at` AS `updated_at` FROM `categories` ;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `app_users`
--
ALTER TABLE `app_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `phone` (`phone`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `chapters`
--
ALTER TABLE `chapters`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `child_profiles`
--
ALTER TABLE `child_profiles`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_child_parent` (`parent_user_id`);

--
-- Indexes for table `classes`
--
ALTER TABLE `classes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `class_key` (`class_key`),
  ADD UNIQUE KEY `level_id` (`level_id`);

--
-- Indexes for table `class_subjects`
--
ALTER TABLE `class_subjects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_class_subject` (`class_id`,`subject_key`);

--
-- Indexes for table `contacts`
--
ALTER TABLE `contacts`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `game_progress`
--
ALTER TABLE `game_progress`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_game` (`user_id`,`game_key`),
  ADD KEY `idx_game_user` (`user_id`);

--
-- Indexes for table `lessons`
--
ALTER TABLE `lessons`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `lesson_progress`
--
ALTER TABLE `lesson_progress`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_class_subj_lesson` (`user_id`,`class_key`,`subject_key`,`lesson_title`(150)),
  ADD KEY `idx_lp_user` (`user_id`),
  ADD KEY `idx_lp_class` (`class_key`),
  ADD KEY `idx_lp_subject` (`subject_key`);

--
-- Indexes for table `login_logs`
--
ALTER TABLE `login_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user` (`user_id`),
  ADD KEY `idx_email` (`email`);

--
-- Indexes for table `newsletters`
--
ALTER TABLE `newsletters`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_notif_user` (`user_id`),
  ADD KEY `idx_notif_read` (`is_read`);

--
-- Indexes for table `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_pay_user` (`user_id`),
  ADD KEY `idx_pay_order` (`order_id`),
  ADD KEY `idx_pay_class` (`class_id`);

--
-- Indexes for table `stories`
--
ALTER TABLE `stories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD UNIQUE KEY `story_key` (`story_key`),
  ADD KEY `category_id` (`category_id`),
  ADD KEY `author_id` (`author_id`),
  ADD KEY `idx_story_class` (`class_id`);

--
-- Indexes for table `story_characters`
--
ALTER TABLE `story_characters`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `story_progress`
--
ALTER TABLE `story_progress`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_story` (`user_id`,`story_id`),
  ADD KEY `idx_user` (`user_id`),
  ADD KEY `idx_story` (`story_id`);

--
-- Indexes for table `subscriptions`
--
ALTER TABLE `subscriptions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_sub_user` (`user_id`),
  ADD KEY `idx_sub_plan` (`plan_id`),
  ADD KEY `idx_sub_class` (`class_id`);

--
-- Indexes for table `subscription_plans`
--
ALTER TABLE `subscription_plans`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_plan_class` (`class_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `user_activity_logs`
--
ALTER TABLE `user_activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_act_user` (`user_id`),
  ADD KEY `idx_act_action` (`action`);

--
-- Indexes for table `user_rewards`
--
ALTER TABLE `user_rewards`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD KEY `idx_rewards_user` (`user_id`);

--
-- Indexes for table `user_roles`
--
ALTER TABLE `user_roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `role_name` (`role_name`);

--
-- Indexes for table `user_sessions`
--
ALTER TABLE `user_sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_token` (`token`(255));

--
-- Indexes for table `videos`
--
ALTER TABLE `videos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_videos_youtube_video_id` (`youtube_video_id`),
  ADD KEY `idx_video_class` (`class_id`);

--
-- Indexes for table `video_progress`
--
ALTER TABLE `video_progress`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_video` (`user_id`,`video_id`),
  ADD KEY `idx_user` (`user_id`),
  ADD KEY `idx_video` (`video_id`);

--
-- Indexes for table `watch_history`
--
ALTER TABLE `watch_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_wh_user` (`user_id`),
  ADD KEY `idx_wh_video` (`video_id`),
  ADD KEY `idx_wh_story` (`story_id`);

--
-- Indexes for table `web_users`
--
ALTER TABLE `web_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `youtube_channel_settings`
--
ALTER TABLE `youtube_channel_settings`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `youtube_sync_logs`
--
ALTER TABLE `youtube_sync_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_sync_logs_started_at` (`started_at`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `app_users`
--
ALTER TABLE `app_users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `chapters`
--
ALTER TABLE `chapters`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `child_profiles`
--
ALTER TABLE `child_profiles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `classes`
--
ALTER TABLE `classes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `class_subjects`
--
ALTER TABLE `class_subjects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=55;

--
-- AUTO_INCREMENT for table `contacts`
--
ALTER TABLE `contacts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `game_progress`
--
ALTER TABLE `game_progress`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `lessons`
--
ALTER TABLE `lessons`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `lesson_progress`
--
ALTER TABLE `lesson_progress`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1000;

--
-- AUTO_INCREMENT for table `login_logs`
--
ALTER TABLE `login_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=105;

--
-- AUTO_INCREMENT for table `newsletters`
--
ALTER TABLE `newsletters`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `payments`
--
ALTER TABLE `payments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `stories`
--
ALTER TABLE `stories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=50;

--
-- AUTO_INCREMENT for table `story_characters`
--
ALTER TABLE `story_characters`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `story_progress`
--
ALTER TABLE `story_progress`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `subscriptions`
--
ALTER TABLE `subscriptions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=61;

--
-- AUTO_INCREMENT for table `subscription_plans`
--
ALTER TABLE `subscription_plans`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=36;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=119;

--
-- AUTO_INCREMENT for table `user_activity_logs`
--
ALTER TABLE `user_activity_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=90;

--
-- AUTO_INCREMENT for table `user_rewards`
--
ALTER TABLE `user_rewards`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_roles`
--
ALTER TABLE `user_roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `user_sessions`
--
ALTER TABLE `user_sessions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=69;

--
-- AUTO_INCREMENT for table `videos`
--
ALTER TABLE `videos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=49;

--
-- AUTO_INCREMENT for table `video_progress`
--
ALTER TABLE `video_progress`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `watch_history`
--
ALTER TABLE `watch_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `web_users`
--
ALTER TABLE `web_users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `youtube_channel_settings`
--
ALTER TABLE `youtube_channel_settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `youtube_sync_logs`
--
ALTER TABLE `youtube_sync_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `fk_pay_class` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `stories`
--
ALTER TABLE `stories`
  ADD CONSTRAINT `fk_story_class` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `stories_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `story_categories` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `stories_ibfk_2` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `subscriptions`
--
ALTER TABLE `subscriptions`
  ADD CONSTRAINT `fk_sub_class` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `subscription_plans`
--
ALTER TABLE `subscription_plans`
  ADD CONSTRAINT `fk_plan_class` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `videos`
--
ALTER TABLE `videos`
  ADD CONSTRAINT `fk_video_class` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
