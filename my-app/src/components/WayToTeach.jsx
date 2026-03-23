export default function WayToTeach({title, description }) {
    return (
      <li className="card">
        <p className="card-text">
          <strong>{title}</strong> {description}
        </p>
      </li>
    ) 
}