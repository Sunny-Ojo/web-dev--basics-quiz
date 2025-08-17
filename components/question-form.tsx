"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { X, Save } from "lucide-react"

interface Question {
  id: number
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
}

interface QuestionFormProps {
  question?: Question
  onSave: (question: Omit<Question, "id"> & { id?: number }) => void
  onCancel: () => void
  isEdit?: boolean
}

export function QuestionForm({ question, onSave, onCancel, isEdit = false }: QuestionFormProps) {
  const [formData, setFormData] = useState({
    question: "",
    options: ["", "", "", ""],
    correctAnswer: 0,
    explanation: "",
  })

  useEffect(() => {
    if (question) {
      setFormData({
        question: question.question,
        options: [...question.options],
        correctAnswer: question.correctAnswer,
        explanation: question.explanation || "",
      })
    }
  }, [question])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.question.trim()) return
    if (formData.options.some((option) => !option.trim())) return

    const questionData = {
      ...(isEdit && question ? { id: question.id } : {}),
      question: formData.question.trim(),
      options: formData.options.map((option) => option.trim()),
      correctAnswer: formData.correctAnswer,
      explanation: formData.explanation.trim() || undefined,
    }

    onSave(questionData)
  }

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options]
    newOptions[index] = value
    setFormData({ ...formData, options: newOptions })
  }

  const isValid = formData.question.trim() && formData.options.every((option) => option.trim())

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>{isEdit ? "Edit Question" : "Add New Question"}</CardTitle>
            <CardDescription>
              {isEdit ? "Update the question details below" : "Create a new quiz question"}
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={onCancel}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="question">Question</Label>
            <Textarea
              id="question"
              placeholder="Enter your question here..."
              value={formData.question}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
              className="min-h-[80px]"
              required
            />
          </div>

          <div className="space-y-4">
            <Label>Answer Options</Label>
            <div className="space-y-3">
              {formData.options.map((option, index) => (
                <div key={index} className="flex items-center gap-3">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <Input
                    placeholder={`Option ${String.fromCharCode(65 + index)}`}
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    required
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label>Correct Answer</Label>
            <RadioGroup
              value={formData.correctAnswer.toString()}
              onValueChange={(value) => setFormData({ ...formData, correctAnswer: Number.parseInt(value) })}
            >
              {formData.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1">
                    <span className="font-medium">{String.fromCharCode(65 + index)}:</span>{" "}
                    {option || `Option ${String.fromCharCode(65 + index)}`}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="explanation">Explanation (Optional)</Label>
            <Textarea
              id="explanation"
              placeholder="Provide an explanation for the correct answer..."
              value={formData.explanation}
              onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
              className="min-h-[80px]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={!isValid} className="gap-2">
              <Save className="h-4 w-4" />
              {isEdit ? "Update Question" : "Add Question"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
