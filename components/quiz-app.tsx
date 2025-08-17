"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  CheckCircle,
  XCircle,
  RotateCcw,
  Code,
  Palette,
  Zap,
  LogOut,
  Settings,
  Plus,
  Edit,
  Trash2,
  BarChart3,
  Lock,
  User,
} from "lucide-react"
import { LoginForm } from "./login-form"
import { QuestionForm } from "./question-form"

interface Question {
  id: number
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
}

type QuizType = "html" | "css" | "javascript"

interface QuizData {
  title: string
  description: string
  icon: React.ReactNode
  questions: Question[]
}

interface AuthState {
  isLoggedIn: boolean
  isAdmin: boolean
  username: string
}

const getStoredQuestions = (type: QuizType, defaultQuestions: Question[]): Question[] => {
  if (typeof window === "undefined") return defaultQuestions

  const stored = localStorage.getItem(`quiz-questions-${type}`)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch (error) {
      console.error("Error parsing stored questions:", error)
    }
  }
  return defaultQuestions
}

const saveQuestionsToStorage = (type: QuizType, questions: Question[]) => {
  if (typeof window === "undefined") return
  localStorage.setItem(`quiz-questions-${type}`, JSON.stringify(questions))
}

const defaultHtmlQuestions: Question[] = [
  {
    id: 1,
    question: "What does HTML stand for?",
    options: [
      "Hyper Text Markup Language",
      "High Tech Modern Language",
      "Home Tool Markup Language",
      "Hyperlink and Text Markup Language",
    ],
    correctAnswer: 0,
    explanation:
      "HTML stands for Hyper Text Markup Language, which is the standard markup language for creating web pages.",
  },
  {
    id: 2,
    question: "Choose the correct HTML element for the largest heading:",
    options: ["<heading>", "<h6>", "<h1>", "<head>"],
    correctAnswer: 2,
    explanation: "<h1> is the largest heading element in HTML, with <h6> being the smallest.",
  },
  {
    id: 3,
    question: "What is the correct HTML element for inserting a line break?",
    options: ["<lb>", "<break>", "<br>", "<newline>"],
    correctAnswer: 2,
    explanation: "<br> is a self-closing tag used to insert a line break in HTML.",
  },
  {
    id: 4,
    question: "What is the correct HTML for creating a hyperlink?",
    options: [
      '<a url="http://example.com">Example</a>',
      '<a href="http://example.com">Example</a>',
      '<a link="http://example.com">Example</a>',
      '<link href="http://example.com">Example</link>',
    ],
    correctAnswer: 1,
    explanation: "The <a> tag with the href attribute is used to create hyperlinks in HTML.",
  },
  {
    id: 5,
    question: "Which character is used to indicate an end tag?",
    options: ["*", "<", "/", "\\"],
    correctAnswer: 2,
    explanation: "The forward slash (/) is used to indicate an end tag, like </div> or </p>.",
  },
  {
    id: 6,
    question: "How can you open a link in a new tab/browser window?",
    options: ['target="_blank"', 'new="_blank"', 'target="_new"', 'window="_new"'],
    correctAnswer: 0,
    explanation: 'Adding target="_blank" to an anchor tag opens the link in a new tab or window.',
  },
  {
    id: 7,
    question: "Which of these elements are all <table> elements?",
    options: ["<thead>, <body>, <tr>", "<table>, <head>, <tfoot>", "<thead>, <tbody>, <tfoot>", "<th>, <tt>, <tr>"],
    correctAnswer: 2,
    explanation: "<thead>, <tbody>, and <tfoot> are all valid table elements used to group table content.",
  },
  {
    id: 8,
    question: "Inline elements are normally displayed without starting a new line.",
    options: ["True", "False"],
    correctAnswer: 0,
    explanation:
      "True. Inline elements like <span>, <a>, and <strong> flow with the text and don't start on a new line.",
  },
  {
    id: 9,
    question: "How can you make a numbered list?",
    options: ["<ul>", "<ol>", "<dl>", "<list>"],
    correctAnswer: 1,
    explanation: "<ol> (ordered list) creates a numbered list, while <ul> creates a bulleted list.",
  },
  {
    id: 10,
    question: "How can you make a bulleted list?",
    options: ["<ol>", "<ul>", "<list>", "<bl>"],
    correctAnswer: 1,
    explanation: "<ul> (unordered list) creates a bulleted list with <li> elements for each item.",
  },
  {
    id: 11,
    question: "What is the correct HTML for inserting an image?",
    options: [
      '<img href="image.gif" alt="MyImage">',
      '<img src="image.gif" alt="MyImage">',
      '<image src="image.gif" alt="MyImage">',
      '<img link="image.gif" alt="MyImage">',
    ],
    correctAnswer: 1,
    explanation: "The <img> tag with src attribute specifies the image source, and alt provides alternative text.",
  },
  {
    id: 12,
    question: "Which HTML element defines the title of a document?",
    options: ["<meta>", "<title>", "<head>", "<header>"],
    correctAnswer: 1,
    explanation: "The <title> element defines the title that appears in the browser tab and search results.",
  },
  {
    id: 13,
    question: "Which HTML attribute specifies an alternate text for an image, if the image cannot be displayed?",
    options: ["longdesc", "alt", "src", "title"],
    correctAnswer: 1,
    explanation: "The alt attribute provides alternative text for images, important for accessibility and SEO.",
  },
  {
    id: 14,
    question: "Which attribute is used to specify the URL of a form's action?",
    options: ["method", "action", "target", "enctype"],
    correctAnswer: 1,
    explanation: "The action attribute specifies where to send the form data when the form is submitted.",
  },
  {
    id: 15,
    question: "Which attribute is used with the <input> element to specify the input type?",
    options: ["name", "value", "type", "id"],
    correctAnswer: 2,
    explanation: "The type attribute specifies what kind of input element to display (text, password, email, etc.).",
  },
  {
    id: 16,
    question: "Which attribute is used to provide a unique identifier for an HTML element?",
    options: ["class", "id", "name", "key"],
    correctAnswer: 1,
    explanation:
      "The id attribute provides a unique identifier for an element, used for CSS styling and JavaScript targeting.",
  },
  {
    id: 17,
    question: "Which attribute is used to group elements for CSS styling?",
    options: ["id", "class", "style", "group"],
    correctAnswer: 1,
    explanation: "The class attribute is used to group elements and apply CSS styles to multiple elements at once.",
  },
  {
    id: 18,
    question: "Which attribute is used with the <meta> element to specify the character encoding?",
    options: ["encoding", "charset", "content", "type"],
    correctAnswer: 1,
    explanation: "The charset attribute in the <meta> element specifies the character encoding for the HTML document.",
  },
  {
    id: 19,
    question: "Which attribute is used with the <script> element to specify an external JavaScript file?",
    options: ["href", "src", "link", "file"],
    correctAnswer: 1,
    explanation: "The src attribute in the <script> element specifies the URL of an external JavaScript file.",
  },
  {
    id: 20,
    question: "Which attribute is used with the <link> element to specify the relationship between documents?",
    options: ["type", "href", "rel", "media"],
    correctAnswer: 2,
    explanation:
      "The rel attribute specifies the relationship between the current document and the linked document (e.g., stylesheet, icon).",
  },
]

const defaultCssQuestions: Question[] = [
  {
    id: 1,
    question: "What does CSS stand for?",
    options: ["Creative Style Sheets", "Cascading Style Sheets", "Computer Style Sheets", "Colorful Style Sheets"],
    correctAnswer: 1,
    explanation: "CSS stands for Cascading Style Sheets, used to style and layout web pages.",
  },
  {
    id: 2,
    question: "Which HTML attribute is used to define inline styles?",
    options: ["class", "style", "styles", "font"],
    correctAnswer: 1,
    explanation: "The 'style' attribute is used to add inline CSS styles directly to HTML elements.",
  },
  {
    id: 3,
    question: "Which is the correct CSS syntax?",
    options: ["body:color=black;", "{body;color:black;}", "body {color: black;}", "{body:color=black;}"],
    correctAnswer: 2,
    explanation: "CSS syntax follows the pattern: selector {property: value;}",
  },
  {
    id: 4,
    question: "How do you insert a comment in a CSS file?",
    options: ["// this is a comment", "/* this is a comment */", "' this is a comment", "// this is a comment //"],
    correctAnswer: 1,
    explanation: "CSS comments are written between /* and */ characters.",
  },
  {
    id: 5,
    question: "Which property is used to change the background color?",
    options: ["color", "bgcolor", "background-color", "background"],
    correctAnswer: 2,
    explanation: "The 'background-color' property sets the background color of an element.",
  },
  {
    id: 6,
    question: "How do you add a background color for all <h1> elements?",
    options: [
      "all.h1 {background-color:#FFFFFF;}",
      "h1.all {background-color:#FFFFFF;}",
      "h1 {background-color:#FFFFFF;}",
      "#h1 {background-color:#FFFFFF;}",
    ],
    correctAnswer: 2,
    explanation: "To target all h1 elements, use the element selector: h1 {property: value;}",
  },
  {
    id: 7,
    question: "Which CSS property is used to change the text color of an element?",
    options: ["text-color", "fgcolor", "color", "font-color"],
    correctAnswer: 2,
    explanation: "The 'color' property is used to set the text color of an element.",
  },
  {
    id: 8,
    question: "Which CSS property controls the text size?",
    options: ["font-style", "text-size", "font-size", "text-style"],
    correctAnswer: 2,
    explanation: "The 'font-size' property controls the size of text.",
  },
  {
    id: 9,
    question: "What is the correct CSS syntax for making all the <p> elements bold?",
    options: ["p {text-size:bold;}", "p {font-weight:bold;}", "<p style='font-size:bold;'>", "p {font-style:bold;}"],
    correctAnswer: 1,
    explanation: "The 'font-weight: bold;' property makes text bold.",
  },
  {
    id: 10,
    question: "How do you display hyperlinks without an underline?",
    options: [
      "a {text-decoration:no-underline;}",
      "a {underline:none;}",
      "a {text-decoration:none;}",
      "a {decoration:no-underline;}",
    ],
    correctAnswer: 2,
    explanation: "Use 'text-decoration: none;' to remove underlines from links.",
  },
  {
    id: 11,
    question: "Which property is used to change the font of an element?",
    options: ["font-family", "font-style", "font-weight", "font"],
    correctAnswer: 0,
    explanation: "The 'font-family' property specifies the font for an element.",
  },
  {
    id: 12,
    question: "How do you make each word in a text start with a capital letter?",
    options: ["text-style:capitalize", "text-transform:capitalize", "text-capitalize:true", "font-style:capitalize"],
    correctAnswer: 1,
    explanation: "The 'text-transform: capitalize;' property capitalizes the first letter of each word.",
  },
  {
    id: 13,
    question: "Which property is used to change the left margin of an element?",
    options: ["padding-left", "margin-left", "indent", "left-margin"],
    correctAnswer: 1,
    explanation: "The 'margin-left' property sets the left margin of an element.",
  },
  {
    id: 14,
    question: "What is the default value of the position property?",
    options: ["relative", "fixed", "absolute", "static"],
    correctAnswer: 3,
    explanation: "The default value of the position property is 'static'.",
  },
  {
    id: 15,
    question: "Which CSS property is used to create space between the element's border and inner content?",
    options: ["margin", "padding", "border-spacing", "spacing"],
    correctAnswer: 1,
    explanation: "The 'padding' property creates space between an element's border and its content.",
  },
]

const defaultJavascriptQuestions: Question[] = [
  {
    id: 1,
    question: "What does JavaScript primarily add to web pages?",
    options: ["Structure and content", "Styling and layout", "Interactivity and behavior", "Database connectivity"],
    correctAnswer: 2,
    explanation:
      "JavaScript adds interactivity and dynamic behavior to web pages, while HTML provides structure and CSS provides styling.",
  },
  {
    id: 2,
    question: "Which of the following is the correct way to declare a variable in JavaScript?",
    options: ["variable myVar = 5;", "var myVar = 5;", "declare myVar = 5;", "int myVar = 5;"],
    correctAnswer: 1,
    explanation: "In JavaScript, variables are declared using 'var', 'let', or 'const' keywords.",
  },
  {
    id: 3,
    question: "What will be the output of: console.log(typeof null)?",
    options: ["null", "undefined", "object", "boolean"],
    correctAnswer: 2,
    explanation:
      "This is a well-known JavaScript quirk. typeof null returns 'object', which is considered a bug in the language but is kept for backward compatibility.",
  },
  {
    id: 4,
    question: "Which method is used to add an element to the end of an array?",
    options: ["append()", "push()", "add()", "insert()"],
    correctAnswer: 1,
    explanation:
      "The push() method adds one or more elements to the end of an array and returns the new length of the array.",
  },
  {
    id: 5,
    question: "What is the correct way to write a JavaScript function?",
    options: [
      "function = myFunction() { }",
      "function myFunction() { }",
      "create myFunction() { }",
      "def myFunction() { }",
    ],
    correctAnswer: 1,
    explanation:
      "Functions in JavaScript are declared using the 'function' keyword followed by the function name and parentheses.",
  },
  {
    id: 6,
    question: "Which operator is used to compare both value and type in JavaScript?",
    options: ["==", "=", "===", "!="],
    correctAnswer: 2,
    explanation:
      "The === operator (strict equality) compares both value and type, while == (loose equality) only compares values after type coercion.",
  },
  {
    id: 7,
    question: "What will be the result of: 3 + '3' in JavaScript?",
    options: ["6", "33", "Error", "undefined"],
    correctAnswer: 1,
    explanation:
      "JavaScript performs type coercion. When adding a number and a string, the number is converted to a string, resulting in string concatenation: '33'.",
  },
  {
    id: 8,
    question: "Which method is used to remove the last element from an array?",
    options: ["removeLast()", "pop()", "delete()", "splice()"],
    correctAnswer: 1,
    explanation: "The pop() method removes the last element from an array and returns that element.",
  },
  {
    id: 9,
    question: "What is the correct way to write a JavaScript comment?",
    options: [
      "<!-- This is a comment -->",
      "/* This is a comment */",
      "// This is a comment",
      "Both B and C are correct",
    ],
    correctAnswer: 3,
    explanation: "JavaScript supports both single-line comments (//) and multi-line comments (/* */).",
  },
  {
    id: 10,
    question: "Which event occurs when the user clicks on an HTML element?",
    options: ["onchange", "onclick", "onmouseclick", "onselect"],
    correctAnswer: 1,
    explanation: "The 'onclick' event occurs when a user clicks on an HTML element.",
  },
  {
    id: 11,
    question: "What does the 'this' keyword refer to in JavaScript?",
    options: ["The current function", "The global object", "The object that owns the code", "The previous object"],
    correctAnswer: 2,
    explanation:
      "The 'this' keyword refers to the object that owns the JavaScript code. Its value depends on how the function is called.",
  },
  {
    id: 12,
    question: "Which method converts a JSON string into a JavaScript object?",
    options: ["JSON.stringify()", "JSON.parse()", "JSON.convert()", "JSON.object()"],
    correctAnswer: 1,
    explanation:
      "JSON.parse() converts a JSON string into a JavaScript object, while JSON.stringify() does the opposite.",
  },
  {
    id: 13,
    question: "What is the difference between 'let' and 'var' in JavaScript?",
    options: [
      "No difference",
      "'let' has block scope, 'var' has function scope",
      "'var' has block scope, 'let' has function scope",
      "'let' is faster than 'var'",
    ],
    correctAnswer: 1,
    explanation:
      "'let' has block scope and cannot be redeclared in the same scope, while 'var' has function scope and can be redeclared.",
  },
  {
    id: 14,
    question: "Which method is used to find the length of a string in JavaScript?",
    options: ["length()", "size()", "length", "count()"],
    correctAnswer: 2,
    explanation: "The 'length' property (not a method) returns the number of characters in a string.",
  },
  {
    id: 15,
    question: "What will 'Boolean(0)' return in JavaScript?",
    options: ["true", "false", "0", "undefined"],
    correctAnswer: 1,
    explanation:
      "In JavaScript, 0 is a falsy value, so Boolean(0) returns false. Other falsy values include false, null, undefined, NaN, and empty string.",
  },
]

const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export default function QuizApp() {
  const [activeQuiz, setActiveQuiz] = useState<QuizType>("html")
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [quizQuestions, setQuizQuestions] = useState<Record<QuizType, Question[]>>({
    html: [],
    css: [],
    javascript: [],
  })
  const [shuffledQuestions, setShuffledQuestions] = useState<Record<QuizType, Question[]>>({
    html: [],
    css: [],
    javascript: [],
  })
  const [showResults, setShowResults] = useState(false)
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [authState, setAuthState] = useState<AuthState>({
    isLoggedIn: false,
    isAdmin: false,
    username: "",
  })
  const [showAdminPanel, setShowAdminPanel] = useState(false)
  const [adminActiveTab, setAdminActiveTab] = useState<"overview" | "questions">("overview")
  const [showQuestionForm, setShowQuestionForm] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null)
  const [showLoginForm, setShowLoginForm] = useState(false)

  useEffect(() => {
    const htmlQuestions = getStoredQuestions("html", defaultHtmlQuestions)
    const cssQuestions = getStoredQuestions("css", defaultCssQuestions)
    const javascriptQuestions = getStoredQuestions("javascript", defaultJavascriptQuestions)

    setQuizQuestions({
      html: htmlQuestions,
      css: cssQuestions,
      javascript: javascriptQuestions,
    })

    setShuffledQuestions({
      html: shuffleArray(htmlQuestions),
      css: shuffleArray(cssQuestions),
      javascript: shuffleArray(javascriptQuestions),
    })
  }, [])

  useEffect(() => {
    const savedAuth = localStorage.getItem("quiz-auth")
    if (savedAuth) {
      try {
        const parsedAuth = JSON.parse(savedAuth)
        setAuthState(parsedAuth)
      } catch (error) {
        localStorage.removeItem("quiz-auth")
      }
    }
  }, [])

  const quizData: Record<QuizType, QuizData> = {
    html: {
      title: "HTML Fundamentals",
      description: "Test your knowledge of HTML basics",
      icon: <Code className="h-5 w-5" />,
      questions: quizQuestions.html,
    },
    css: {
      title: "CSS Fundamentals",
      description: "Test your knowledge of CSS styling",
      icon: <Palette className="h-5 w-5" />,
      questions: quizQuestions.css,
    },
    javascript: {
      title: "JavaScript Fundamentals",
      description: "Test your knowledge of JavaScript programming",
      icon: <Zap className="h-5 w-5" />,
      questions: quizQuestions.javascript,
    },
  }

  const handleLogin = (isAdmin: boolean) => {
    const newAuthState = {
      isLoggedIn: true,
      isAdmin,
      username: isAdmin ? "sunshinecoder" : "",
    }
    setAuthState(newAuthState)
    setShowLoginForm(false)
  }

  const handleLogout = () => {
    localStorage.removeItem("quiz-auth")
    setAuthState({
      isLoggedIn: false,
      isAdmin: false,
      username: "",
    })
    setShowAdminPanel(false)
  }

  const getNextQuestionId = (type: QuizType): number => {
    const questions = quizQuestions[type]
    return questions.length > 0 ? Math.max(...questions.map((q) => q.id)) + 1 : 1
  }

  const handleAddQuestion = (questionData: Omit<Question, "id">) => {
    const newQuestion: Question = {
      ...questionData,
      id: getNextQuestionId(activeQuiz),
    }

    const updatedQuestions = [...quizQuestions[activeQuiz], newQuestion]

    setQuizQuestions((prev) => ({
      ...prev,
      [activeQuiz]: updatedQuestions,
    }))

    setShuffledQuestions((prev) => ({
      ...prev,
      [activeQuiz]: shuffleArray(updatedQuestions),
    }))

    saveQuestionsToStorage(activeQuiz, updatedQuestions)
    setShowQuestionForm(false)
  }

  const handleEditQuestion = (questionData: Omit<Question, "id"> & { id?: number }) => {
    if (!editingQuestion) return

    const updatedQuestion: Question = {
      ...questionData,
      id: editingQuestion.id,
    }

    const updatedQuestions = quizQuestions[activeQuiz].map((q) => (q.id === editingQuestion.id ? updatedQuestion : q))

    setQuizQuestions((prev) => ({
      ...prev,
      [activeQuiz]: updatedQuestions,
    }))

    setShuffledQuestions((prev) => ({
      ...prev,
      [activeQuiz]: shuffleArray(updatedQuestions),
    }))

    saveQuestionsToStorage(activeQuiz, updatedQuestions)
    setEditingQuestion(null)
    setShowQuestionForm(false)
  }

  const handleDeleteQuestion = (questionId: number) => {
    if (!confirm("Are you sure you want to delete this question?")) return

    const updatedQuestions = quizQuestions[activeQuiz].filter((q) => q.id !== questionId)

    setQuizQuestions((prev) => ({
      ...prev,
      [activeQuiz]: updatedQuestions,
    }))

    setShuffledQuestions((prev) => ({
      ...prev,
      [activeQuiz]: shuffleArray(updatedQuestions),
    }))

    saveQuestionsToStorage(activeQuiz, updatedQuestions)
  }

  const handleCancelQuestionForm = () => {
    setShowQuestionForm(false)
    setEditingQuestion(null)
  }

  const resetQuiz = () => {
    setCurrentQuestion(0)
    setShowResults(false)
    setQuizCompleted(false)
    setShuffledQuestions((prev) => ({
      ...prev,
      [activeQuiz]: shuffleArray(quizData[activeQuiz].questions),
    }))
  }

  const switchQuiz = (quizType: QuizType) => {
    setActiveQuiz(quizType)
    setCurrentQuestion(0)
    setShowResults(false)
    setQuizCompleted(false)
    setShuffledQuestions((prev) => ({
      ...prev,
      [quizType]: shuffleArray(quizData[quizType].questions),
    }))
  }

  const calculateScore = () => {
    const questions = quizQuestions[activeQuiz]
    const answers = selectedAnswer
    return answers.reduce((score, answer, index) => {
      return score + (answer === questions[index].correctAnswer ? 1 : 0)
    }, 0)
  }

  const handleNextQuestion = () => {
    if (currentQuestion < quizQuestions[activeQuiz].length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
    } else {
      setQuizCompleted(true)
      setShowResults(true)
    }
  }

  const questions = shuffledQuestions[activeQuiz]
  const currentQuestionData = questions[currentQuestion]

  if (!currentQuestionData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading quiz...</p>
          </div>
        </div>
      </div>
    )
  }

  if (showLoginForm) {
    return <LoginForm onLogin={handleLogin} />
  }

  if (showAdminPanel && authState.isAdmin) {
    const totalQuestions = Object.values(quizQuestions).reduce((sum, questions) => sum + questions.length, 0)

    if (showQuestionForm) {
      return (
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <QuestionForm
            question={editingQuestion || undefined}
            onSave={editingQuestion ? handleEditQuestion : handleAddQuestion}
            onCancel={handleCancelQuestionForm}
            isEdit={!!editingQuestion}
          />
        </div>
      )
    }

    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-primary">Admin Dashboard</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowAdminPanel(false)}>
              Back to Quiz
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        <div className="flex gap-4 mb-6">
          <Button
            variant={adminActiveTab === "overview" ? "default" : "outline"}
            onClick={() => setAdminActiveTab("overview")}
            className="gap-2"
          >
            <BarChart3 className="h-4 w-4" />
            Overview
          </Button>
          <Button
            variant={adminActiveTab === "questions" ? "default" : "outline"}
            onClick={() => setAdminActiveTab("questions")}
            className="gap-2"
          >
            <Edit className="h-4 w-4" />
            Manage Questions
          </Button>
        </div>

        {adminActiveTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Questions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalQuestions}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">HTML Questions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">{quizQuestions.html.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">CSS Questions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">{quizQuestions.css.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">JavaScript Questions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-600">{quizQuestions.javascript.length}</div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {Object.entries(quizData).map(([key, data]) => (
                <Card key={key}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {data.icon}
                      {data.title}
                    </CardTitle>
                    <CardDescription>{data.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Questions</span>
                      <Badge variant="secondary">{data.questions.length}</Badge>
                    </div>
                    <div className="space-y-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full gap-2 bg-transparent"
                        onClick={() => {
                          setAdminActiveTab("questions")
                          setActiveQuiz(key as QuizType)
                        }}
                      >
                        <Edit className="h-4 w-4" />
                        Manage Questions
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {adminActiveTab === "questions" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex gap-2">
                {Object.entries(quizData).map(([key, data]) => (
                  <Button
                    key={key}
                    variant={activeQuiz === key ? "default" : "outline"}
                    onClick={() => setActiveQuiz(key as QuizType)}
                    className="gap-2"
                  >
                    {data.icon}
                    {data.title}
                  </Button>
                ))}
              </div>
              <Button className="gap-2" onClick={() => setShowQuestionForm(true)}>
                <Plus className="h-4 w-4" />
                Add Question
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {quizData[activeQuiz].icon}
                  {quizData[activeQuiz].title} Questions
                </CardTitle>
                <CardDescription>
                  Manage questions for the {quizData[activeQuiz].title.toLowerCase()} quiz
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {quizQuestions[activeQuiz].map((question, index) => (
                    <Card key={question.id} className="border-l-4 border-l-primary">
                      <CardContent className="pt-4">
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline">Q{index + 1}</Badge>
                              <span className="text-sm text-muted-foreground">ID: {question.id}</span>
                            </div>
                            <h4 className="font-medium mb-2">{question.question}</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
                              {question.options.map((option, optionIndex) => (
                                <div
                                  key={optionIndex}
                                  className={`text-sm p-2 rounded border ${
                                    optionIndex === question.correctAnswer
                                      ? "bg-green-50 border-green-200 text-green-800"
                                      : "bg-gray-50 border-gray-200"
                                  }`}
                                >
                                  <span className="font-medium">{String.fromCharCode(65 + optionIndex)}:</span> {option}
                                </div>
                              ))}
                            </div>
                            {question.explanation && (
                              <p className="text-sm text-muted-foreground italic">{question.explanation}</p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingQuestion(question)
                                setShowQuestionForm(true)
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleDeleteQuestion(question.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    )
  }

  const progress = ((currentQuestion + 1) / questions.length) * 100

  if (showResults) {
    const score = calculateScore()
    const percentage = Math.round((score / questions.length) * 100)

    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex justify-between items-center mb-6">
          <div className="flex justify-center gap-2">
            {Object.entries(quizData).map(([key, data]) => (
              <Button
                key={key}
                variant={activeQuiz === key ? "default" : "outline"}
                onClick={() => switchQuiz(key as QuizType)}
                className="gap-2"
              >
                {data.icon}
                {data.title}
              </Button>
            ))}
          </div>
          <div className="flex gap-2">
            {authState.isAdmin && (
              <Button variant="outline" onClick={() => setShowAdminPanel(true)}>
                <Settings className="h-4 w-4 mr-2" />
                Admin
              </Button>
            )}
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        <Card className="w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-primary">Quiz Results</CardTitle>
            <CardDescription className="text-lg">{quizData[activeQuiz].title} Complete</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="text-6xl font-bold text-primary mb-2">{percentage}%</div>
              <div className="text-xl text-muted-foreground">
                {score} out of {questions.length} correct
              </div>
            </div>

            <div className="space-y-4">
              {questions.map((question, index) => {
                const userAnswer = selectedAnswer[index]
                const isCorrect = userAnswer === question.correctAnswer

                return (
                  <Card
                    key={question.id}
                    className={`border-l-4 ${isCorrect ? "border-l-green-500" : "border-l-red-500"}`}
                  >
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-3">
                        {isCorrect ? (
                          <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                        )}
                        <div className="flex-1">
                          <p className="font-medium mb-2">{question.question}</p>
                          <div className="space-y-1 text-sm">
                            <p className="text-muted-foreground">
                              Your answer:{" "}
                              <span className={isCorrect ? "text-green-600" : "text-red-600"}>
                                {question.options[userAnswer]}
                              </span>
                            </p>
                            {!isCorrect && (
                              <p className="text-muted-foreground">
                                Correct answer:{" "}
                                <span className="text-green-600">{question.options[question.correctAnswer]}</span>
                              </p>
                            )}
                            {question.explanation && (
                              <p className="text-muted-foreground italic">{question.explanation}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            <div className="text-center">
              <Button onClick={resetQuiz} className="gap-2">
                <RotateCcw className="h-4 w-4" />
                Take Quiz Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-primary">Web Development Quiz</h1>
        <div className="flex gap-2">
          {!authState.isLoggedIn ? (
            <Button variant="outline" onClick={() => setShowLoginForm(true)}>
              <User className="h-4 w-4 mr-2" />
              Login
            </Button>
          ) : (
            <>
              {authState.isAdmin && (
                <Button variant="outline" onClick={() => setShowAdminPanel(true)}>
                  <Settings className="h-4 w-4 mr-2" />
                  Admin
                </Button>
              )}
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </>
          )}
        </div>
      </div>

      {!showResults && (
        <div className="flex justify-center gap-2 mb-8">
          <Button
            variant={activeQuiz === "html" ? "default" : "outline"}
            onClick={() => switchQuiz("html")}
            className="gap-2"
          >
            <Code className="h-4 w-4" />
            HTML
          </Button>
          <Button
            variant={activeQuiz === "css" ? "default" : "outline"}
            onClick={() => (authState.isAdmin ? switchQuiz("css") : null)}
            className="gap-2"
            disabled={!authState.isAdmin}
          >
            <Palette className="h-4 w-4" />
            CSS {!authState.isAdmin && <Lock className="h-3 w-3 ml-1" />}
          </Button>
          <Button
            variant={activeQuiz === "javascript" ? "default" : "outline"}
            onClick={() => (authState.isAdmin ? switchQuiz("javascript") : null)}
            className="gap-2"
            disabled={!authState.isAdmin}
          >
            <Zap className="h-4 w-4" />
            JavaScript {!authState.isAdmin && <Lock className="h-3 w-3 ml-1" />}
          </Button>
        </div>
      )}

      {!authState.isAdmin && (
        <div className="text-center mb-6">
          <p className="text-sm text-muted-foreground">
            CSS and JavaScript quizzes are available for admin users.
            <Button variant="link" className="p-0 h-auto ml-1" onClick={() => setShowLoginForm(true)}>
              Login here
            </Button>
          </p>
        </div>
      )}

      {!showResults && (
        <div className="mb-8">
          <Progress value={progress} className="h-2" />
        </div>
      )}

      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <div className="flex justify-between items-center mb-4">
            <Badge variant="outline" className="text-sm">
              Question {currentQuestion + 1} of {questions.length}
            </Badge>
            <div className="text-sm text-gray-500">{quizData[activeQuiz].title}</div>
          </div>
          <Progress value={(currentQuestion / questions.length) * 100} className="mb-4" />
        </CardHeader>
        <CardContent>
          <CardTitle className="text-xl">{currentQuestionData.question}</CardTitle>
          <div className="space-y-3 mt-6">
            {currentQuestionData.options.map((option, index) => (
              <Button
                key={index}
                variant={selectedAnswer === index ? "default" : "outline"}
                className="w-full text-left justify-start h-auto p-4"
                onClick={() => setSelectedAnswer(index)}
              >
                <span className="font-medium mr-3">{String.fromCharCode(65 + index)}.</span>
                {option}
              </Button>
            ))}
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
          >
            Previous
          </Button>
          <Button onClick={handleNextQuestion} disabled={selectedAnswer === null}>
            {currentQuestion === questions.length - 1 ? "Finish Quiz" : "Next"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

export { QuizApp }
