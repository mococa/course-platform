package payments

type PurchaseType string

const (
	PurchaseTypeCourse PurchaseType = "course_purchase"
)

func (pt PurchaseType) IsValid() bool {
	switch pt {
	case PurchaseTypeCourse:
		return true
	default:
		return false
	}
}
